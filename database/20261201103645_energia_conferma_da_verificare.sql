-- Mantiene la prova CSV e l'attesa esplicita di un nuovo CSV.
-- Da verificare resta consultabile fino alla conferma dell'operatore.
CREATE OR REPLACE FUNCTION public.vendita_energia_pronta(p_id uuid, p_punto text, p_numero text, p_gestore text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.vendita_energia_verifiche v
    WHERE v.contratto_id = p_id AND v.stato = 'in_attesa_verifica'
      AND mirox_private.energia_codice(p_punto) <> '' AND mirox_private.energia_codice(p_numero) <> ''
      AND mirox_private.energia_codice(v.riscontro->>0) = mirox_private.energia_codice(p_punto)
      AND mirox_private.energia_codice(v.riscontro->>1) = mirox_private.energia_codice(p_numero)
      AND (v.tipo_pratica_csv IS NOT NULL OR jsonb_array_length(v.riscontro) = 3)
      AND NOT EXISTS (
        SELECT 1 FROM public.vendita_stati_verifica_manuale m
        WHERE m.contratto_id = p_id AND m.stato = 'in_attesa_csv'
      )
  );
$$;
