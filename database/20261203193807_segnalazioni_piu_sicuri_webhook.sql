BEGIN;

CREATE TABLE public.segnalazioni_piu_sicuri_webhook (
  request_id uuid PRIMARY KEY,
  segnalazione_id integer UNIQUE REFERENCES public.segnalazioni(id) ON DELETE CASCADE,
  autore uuid NOT NULL,
  cellulari text[] NOT NULL CHECK (cardinality(cellulari) > 0),
  dry_run boolean NOT NULL,
  creato_at timestamptz NOT NULL DEFAULT now(),
  invia_at timestamptz,
  tentativi smallint NOT NULL DEFAULT 0 CHECK (tentativi BETWEEN 0 AND 3),
  claim_token uuid,
  consegnato_at timestamptz,
  esito jsonb,
  esito_at timestamptz,
  CHECK (dry_run = (segnalazione_id IS NULL))
);
CREATE INDEX segnalazioni_piu_sicuri_webhook_invia_idx
  ON public.segnalazioni_piu_sicuri_webhook (invia_at, request_id) WHERE invia_at IS NOT NULL;
ALTER TABLE public.segnalazioni_piu_sicuri_webhook ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.segnalazioni_piu_sicuri_webhook FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.segnalazioni_piu_sicuri_webhook TO service_role;

CREATE FUNCTION public.segnalazioni_piu_sicuri_crea(
  p_request_id uuid, p_autore uuid, p_operatore text, p_cf text,
  p_ragione_sociale text, p_cellulari text[], p_invia boolean
) RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  job public.segnalazioni_piu_sicuri_webhook%ROWTYPE;
  seg_id integer;
BEGIN
  IF cardinality(p_cellulari) IS NULL OR cardinality(p_cellulari) = 0 OR EXISTS (
    SELECT FROM unnest(p_cellulari) AS n WHERE n IS NULL OR n !~ '^[0-9]{9,10}$'
  ) OR cardinality(p_cellulari) <> (SELECT count(DISTINCT n) FROM unnest(p_cellulari) AS n) THEN
    RAISE EXCEPTION 'Cellulari non validi' USING ERRCODE = '22023';
  END IF;

  -- Lo stesso invio (anche se la risposta HTTP si perde) crea una sola segnalazione.
  PERFORM pg_advisory_xact_lock(hashtextextended('segnalazioni_piu_sicuri:' || p_request_id, 0));
  SELECT * INTO job FROM public.segnalazioni_piu_sicuri_webhook WHERE request_id = p_request_id;
  IF FOUND THEN
    IF job.autore = p_autore AND job.cellulari = p_cellulari AND NOT job.dry_run AND EXISTS (
      SELECT FROM public.segnalazioni s WHERE s.id = job.segnalazione_id
        AND s.codice_fiscale_piva = p_cf AND s.ragione_sociale = p_ragione_sociale
    ) THEN
      RETURN job.segnalazione_id;
    END IF;
    RAISE EXCEPTION 'Invio già registrato con dati diversi' USING ERRCODE = '23505';
  END IF;

  INSERT INTO public.segnalazioni (
    stato, operatore, ragione_sociale, codice_fiscale_piva, gestione_pratica, dettagli_segnalazione
  ) VALUES (
    'Da gestire', p_operatore, p_ragione_sociale, p_cf, 'Disattivazione Più Sicuri',
    'Cellulari da disattivare' || chr(10) || array_to_string(p_cellulari, chr(10))
  ) RETURNING id INTO seg_id;

  INSERT INTO public.segnalazioni_piu_sicuri_webhook (
    request_id, segnalazione_id, autore, cellulari, dry_run, invia_at
  ) VALUES (
    p_request_id, seg_id, p_autore, p_cellulari, false, CASE WHEN p_invia THEN now() END
  );
  RETURN seg_id;
END;
$$;

CREATE FUNCTION public.segnalazioni_piu_sicuri_claim(p_live boolean)
RETURNS SETOF public.segnalazioni_piu_sicuri_webhook
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  job public.segnalazioni_piu_sicuri_webhook%ROWTYPE;
BEGIN
  FOR job IN
    SELECT * FROM public.segnalazioni_piu_sicuri_webhook
    WHERE invia_at <= now() AND (p_live OR dry_run)
    ORDER BY invia_at, request_id LIMIT 5 FOR UPDATE SKIP LOCKED
  LOOP
    IF job.tentativi = 3 OR (NOT job.dry_run AND NOT EXISTS (
      SELECT FROM public.segnalazioni s WHERE s.id = job.segnalazione_id
        AND s.stato IN ('Da gestire', 'In attesa Assegnazione', 'Assegnata')
        AND s.gestione_pratica = 'Disattivazione Più Sicuri'
        AND s.dettagli_segnalazione = 'Cellulari da disattivare' || chr(10) || array_to_string(job.cellulari, chr(10))
    )) THEN
      UPDATE public.segnalazioni_piu_sicuri_webhook
        SET invia_at = NULL, claim_token = NULL WHERE request_id = job.request_id;
    ELSE
      UPDATE public.segnalazioni_piu_sicuri_webhook SET
        tentativi = job.tentativi + 1, claim_token = gen_random_uuid(),
        invia_at = clock_timestamp() + interval '2 minutes'
      WHERE request_id = job.request_id RETURNING * INTO job;
      RETURN NEXT job;
    END IF;
  END LOOP;
END;
$$;

CREATE FUNCTION public.segnalazioni_piu_sicuri_consegna(p_id uuid, p_token uuid, p_ok boolean)
RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$
  UPDATE public.segnalazioni_piu_sicuri_webhook SET
    consegnato_at = CASE WHEN p_ok THEN clock_timestamp() END,
    invia_at = CASE WHEN NOT p_ok AND tentativi < 3 THEN clock_timestamp() +
      CASE WHEN tentativi = 1 THEN interval '30 seconds' ELSE interval '2 minutes' END END,
    claim_token = NULL
  WHERE request_id = p_id AND claim_token = p_token;
$$;

CREATE FUNCTION public.segnalazioni_piu_sicuri_esito(
  p_id uuid, p_segnalazione text, p_dry_run boolean, p_stato text, p_esiti jsonb
) RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  job public.segnalazioni_piu_sicuri_webhook%ROWTYPE;
  riusciti integer;
  stato_calcolato text;
  data_esito timestamptz := clock_timestamp();
  riepilogo text;
  salvato integer;
BEGIN
  SELECT * INTO job FROM public.segnalazioni_piu_sicuri_webhook WHERE request_id = p_id FOR UPDATE;
  IF NOT FOUND OR job.tentativi = 0 THEN RETURN 'sconosciuto'; END IF;
  IF p_dry_run IS DISTINCT FROM job.dry_run OR p_segnalazione IS DISTINCT FROM
    (CASE WHEN job.dry_run THEN 'test_' || job.request_id ELSE 'seg_' || job.segnalazione_id END) THEN
    RETURN 'discordante';
  END IF;
  IF jsonb_typeof(p_esiti) IS DISTINCT FROM 'object' OR NOT (p_esiti ?& job.cellulari) THEN
    RETURN 'discordante';
  END IF;
  IF (SELECT count(*) FROM jsonb_each_text(p_esiti)) <> cardinality(job.cellulari)
    OR EXISTS (SELECT FROM jsonb_each_text(p_esiti) WHERE value IS NULL
      OR value NOT IN ('disattivato', 'gia_disattivato', 'errore')) THEN
    RETURN 'discordante';
  END IF;
  SELECT count(*) INTO riusciti FROM jsonb_each_text(p_esiti) WHERE value IN ('disattivato', 'gia_disattivato');
  stato_calcolato := CASE WHEN riusciti = cardinality(job.cellulari) THEN 'completato'
    WHEN riusciti = 0 THEN 'errore' ELSE 'parziale' END;
  IF p_stato IS DISTINCT FROM stato_calcolato THEN RETURN 'discordante'; END IF;
  IF job.esito IS NOT NULL THEN
    RETURN CASE WHEN job.esito = p_esiti THEN 'duplicato' ELSE 'discordante' END;
  END IF;

  UPDATE public.segnalazioni_piu_sicuri_webhook
  SET esito = p_esiti, esito_at = data_esito, consegnato_at = coalesce(consegnato_at, data_esito),
    invia_at = NULL, claim_token = NULL
  WHERE request_id = p_id;

  IF job.dry_run THEN RETURN 'test'; END IF;

  SELECT string_agg(n || ' — ' || CASE p_esiti ->> n
    WHEN 'disattivato' THEN 'Disattivato' WHEN 'gia_disattivato' THEN 'Già disattivato' ELSE 'Da gestire' END,
    chr(10) ORDER BY posizione)
  INTO riepilogo FROM unnest(job.cellulari) WITH ORDINALITY AS elenco(n, posizione);

  UPDATE public.segnalazioni SET
    note_back_office = concat_ws(chr(10) || chr(10), nullif(note_back_office, ''),
      'Esito Grokbot' || chr(10) || riepilogo),
    stato = CASE WHEN stato_calcolato = 'completato' THEN 'Chiuso' ELSE stato END,
    azione_eseguita = CASE WHEN stato_calcolato = 'completato' THEN 'Disattivata' ELSE azione_eseguita END,
    data_apertura_segnalazione = CASE WHEN stato_calcolato = 'completato'
      THEN coalesce(data_apertura_segnalazione, data_esito) ELSE data_apertura_segnalazione END,
    data_chiusura = CASE WHEN stato_calcolato = 'completato' THEN data_esito ELSE data_chiusura END
  WHERE id = job.segnalazione_id AND gestione_pratica = 'Disattivazione Più Sicuri'
    AND stato IN ('Da gestire', 'In attesa Assegnazione', 'Assegnata')
    AND dettagli_segnalazione = 'Cellulari da disattivare' || chr(10) || array_to_string(job.cellulari, chr(10))
  RETURNING id INTO salvato;
  RETURN CASE WHEN salvato IS NULL THEN 'registrato' ELSE stato_calcolato END;
END;
$$;

REVOKE ALL ON FUNCTION public.segnalazioni_piu_sicuri_crea(uuid, uuid, text, text, text, text[], boolean),
  public.segnalazioni_piu_sicuri_claim(boolean), public.segnalazioni_piu_sicuri_consegna(uuid, uuid, boolean),
  public.segnalazioni_piu_sicuri_esito(uuid, text, boolean, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.segnalazioni_piu_sicuri_crea(uuid, uuid, text, text, text, text[], boolean),
  public.segnalazioni_piu_sicuri_claim(boolean), public.segnalazioni_piu_sicuri_consegna(uuid, uuid, boolean),
  public.segnalazioni_piu_sicuri_esito(uuid, text, boolean, text, jsonb) TO service_role;

COMMIT;
