BEGIN;

CREATE OR REPLACE FUNCTION public.vendita_energia_pronta(p_id uuid, p_punto text, p_numero text, p_gestore text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$
  WITH richiesta AS (
    SELECT mirox_private.energia_codice(p_punto) AS punto,
           mirox_private.energia_codice(p_numero) AS numero
  )
  SELECT r.punto <> '' AND r.numero <> ''
    AND NOT EXISTS (
      SELECT 1 FROM public.vendita_stati_verifica_manuale m
      WHERE m.contratto_id = p_id AND m.stato = 'in_attesa_csv'
    )
    AND (
      EXISTS (
        SELECT 1 FROM public.vendita_energia_verifiche v
        WHERE v.contratto_id = p_id AND v.stato = 'in_attesa_verifica'
          AND mirox_private.energia_codice(v.riscontro->>0) = r.punto
          AND mirox_private.energia_codice(v.riscontro->>1) = r.numero
          AND (v.tipo_pratica_csv IS NOT NULL OR jsonb_array_length(v.riscontro) = 3)
      )
      OR EXISTS (
        SELECT 1 FROM public.vendita_stati_verifica_manuale m
        JOIN public.vendita_contratti c ON c.id = m.contratto_id
        WHERE m.contratto_id = p_id AND m.stato = 'in_attesa_verifica'
          AND mirox_private.energia_codice(c.pod_pdr) = r.punto
          AND mirox_private.energia_codice(c.numero_contratto_energia) = r.numero
      )
    )
  FROM richiesta r;
$$;

CREATE OR REPLACE FUNCTION mirox_private.energia_registra_modifica_manuale() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
BEGIN
  IF current_setting('mirox.energia_importazione', true) = 'yes'
    OR ROW(mirox_private.energia_codice(NEW.pod_pdr), mirox_private.energia_codice(NEW.numero_contratto_energia))
       = ROW(mirox_private.energia_codice(OLD.pod_pdr), mirox_private.energia_codice(OLD.numero_contratto_energia))
    OR NOT mirox_private.energia_categoria(NEW.categoria_id, NEW.categoria_snapshot)
    OR NOT EXISTS (SELECT 1 FROM public.vendita_pratiche p WHERE p.id = NEW.pratica_id AND p.stato_pratica = 'inviata')
  THEN RETURN NULL; END IF;

  INSERT INTO public.vendita_energia_verifiche (contratto_id) VALUES (NEW.id)
  ON CONFLICT (contratto_id) DO UPDATE SET
    stato = 'in_attesa_csv', motivo = NULL, motivo_csv = NULL, motivo_fornitore = NULL,
    nota_csv = NULL, csv_id = NULL, csv_at = NULL, riscontro = NULL, tipo_pratica_csv = NULL,
    esito_csv = NULL, contesto = NULL, numero_manuale = NULL, lease = NULL, lease_until = NULL, riprova_at = NULL;

  -- L'esito favorevole riguarda il punto e il numero controllati dall'operatore.
  DELETE FROM public.vendita_stati_verifica_manuale
  WHERE contratto_id = NEW.id AND stato = 'in_attesa_verifica';
  RETURN NULL;
END;
$$;

COMMIT;
