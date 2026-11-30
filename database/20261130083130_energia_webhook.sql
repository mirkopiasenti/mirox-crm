BEGIN;

CREATE TABLE public.vendita_energia_webhook (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  imported_by uuid NOT NULL,
  imported_at timestamptz NOT NULL,
  rows_imported integer NOT NULL CHECK (rows_imported BETWEEN 1 AND 60000),
  pratiche_in_attesa_verifica bigint NOT NULL CHECK (pratiche_in_attesa_verifica >= 0),
  run_at timestamptz NOT NULL,
  attempts smallint NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 3),
  claim_token uuid
);

CREATE UNIQUE INDEX vendita_energia_webhook_pending_actor_idx
  ON public.vendita_energia_webhook (imported_by) WHERE attempts = 0;
CREATE INDEX vendita_energia_webhook_run_at_idx ON public.vendita_energia_webhook (run_at, id);

ALTER TABLE public.vendita_energia_webhook ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.vendita_energia_webhook FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.vendita_energia_webhook TO service_role;

CREATE FUNCTION public.vendita_energia_importa_csv_con_webhook(p_hash text, p_autore uuid, p_righe jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  risultato jsonb;
  completato_at timestamptz;
  attesa bigint;
BEGIN
  risultato := public.vendita_energia_importa_csv(p_hash, p_autore, p_righe);
  completato_at := clock_timestamp();

  SELECT count(*) INTO attesa
  FROM public.vendita_contratti c
  JOIN public.vendita_pratiche p ON p.id = c.pratica_id AND p.stato_pratica = 'inviata'
  LEFT JOIN public.vendita_energia_verifiche v ON v.contratto_id = c.id
  LEFT JOIN public.vendita_stati_verifica_manuale m ON m.contratto_id = c.id
  WHERE c.stato_controllo = 'da_controllare'
    AND mirox_private.energia_categoria(c.categoria_id, c.categoria_snapshot)
    AND coalesce(
      CASE WHEN m.stato IN ('in_attesa_csv', 'in_attesa_verifica', 'da_verificare') THEN m.stato END,
      v.stato
    ) = 'in_attesa_verifica';

  INSERT INTO public.vendita_energia_webhook
    (imported_by, imported_at, rows_imported, pratiche_in_attesa_verifica, run_at)
  VALUES (p_autore, completato_at, jsonb_array_length(p_righe), attesa, completato_at + interval '5 minutes')
  ON CONFLICT (imported_by) WHERE attempts = 0 DO UPDATE SET
    imported_at = excluded.imported_at,
    rows_imported = excluded.rows_imported,
    pratiche_in_attesa_verifica = excluded.pratiche_in_attesa_verifica,
    run_at = excluded.run_at;

  RETURN risultato;
END;
$$;

CREATE FUNCTION public.vendita_energia_webhook_claim()
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  job public.vendita_energia_webhook%ROWTYPE;
BEGIN
  SELECT * INTO job FROM public.vendita_energia_webhook
  WHERE run_at <= clock_timestamp() ORDER BY run_at, id LIMIT 1 FOR UPDATE SKIP LOCKED;
  IF NOT FOUND THEN RETURN NULL; END IF;

  -- Se il terzo invio è stato interrotto, chiudilo senza un quarto POST.
  IF job.attempts = 3 THEN
    DELETE FROM public.vendita_energia_webhook WHERE id = job.id;
    RETURN to_jsonb(job) || jsonb_build_object('expired', true);
  END IF;

  UPDATE public.vendita_energia_webhook SET
    attempts = job.attempts + 1,
    claim_token = gen_random_uuid(),
    -- Oltre il timeout HTTP, con margine per salvare l'esito e rispettare il backoff
    -- anche se l'invocazione viene interrotta prima di registrarlo.
    run_at = clock_timestamp() + CASE WHEN job.attempts = 1 THEN interval '150 seconds' ELSE interval '60 seconds' END
  WHERE id = job.id RETURNING * INTO job;
  RETURN to_jsonb(job);
END;
$$;

CREATE FUNCTION public.vendita_energia_webhook_finish(p_id uuid, p_token uuid, p_success boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  job public.vendita_energia_webhook%ROWTYPE;
BEGIN
  SELECT * INTO job FROM public.vendita_energia_webhook
  WHERE id = p_id AND claim_token = p_token FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;

  IF p_success OR job.attempts = 3 THEN
    DELETE FROM public.vendita_energia_webhook WHERE id = job.id;
  ELSE
    UPDATE public.vendita_energia_webhook SET claim_token = NULL,
      run_at = clock_timestamp() + CASE WHEN job.attempts = 1 THEN interval '30 seconds' ELSE interval '2 minutes' END
    WHERE id = job.id;
  END IF;
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.vendita_energia_importa_csv_con_webhook(text, uuid, jsonb),
  public.vendita_energia_webhook_claim(), public.vendita_energia_webhook_finish(uuid, uuid, boolean)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.vendita_energia_importa_csv_con_webhook(text, uuid, jsonb),
  public.vendita_energia_webhook_claim(), public.vendita_energia_webhook_finish(uuid, uuid, boolean)
  TO service_role;

COMMIT;
