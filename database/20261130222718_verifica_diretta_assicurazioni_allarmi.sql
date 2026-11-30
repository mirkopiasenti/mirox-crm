BEGIN;

CREATE FUNCTION public.vendita_verifica_diretta_pratica_inviata()
RETURNS trigger
-- I due trigger post-vendita storici risolvono le tabelle nello schema public.
LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog, public, pg_temp
AS $$
BEGIN
  UPDATE public.vendita_contratti AS c
  SET stato_controllo = 'controllato', controllato_da = NULL, controllato_at = now()
  FROM public.vendita_categorie AS categoria
  WHERE c.pratica_id = NEW.id
    AND c.stato_controllo = 'da_controllare'
    AND c.categoria_id = categoria.id
    AND categoria.nome IN ('Assicurazioni', 'Allarmi');

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.vendita_verifica_diretta_pratica_inviata()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.vendita_verifica_diretta_pratica_inviata() TO service_role;

-- A precede P a parità di evento: l'accodamento documentale legge già lo
-- stato aggiornato. I trigger su vendita_contratti aprono le righe post-vendita.
CREATE TRIGGER trg_verifica_al_invio
  AFTER UPDATE OF stato_pratica ON public.vendita_pratiche
  FOR EACH ROW WHEN (OLD.stato_pratica = 'bozza' AND NEW.stato_pratica = 'inviata')
  EXECUTE FUNCTION public.vendita_verifica_diretta_pratica_inviata();

-- Migra solo le pratiche già inviate e ancora in attesa. Le precedenti prove
-- documentali rimangono archiviate, senza creare nuove revisioni o ritentativi.
SET LOCAL mirox.verifica_commit = 'yes';

UPDATE public.vendita_contratti AS c
SET stato_controllo = 'controllato', controllato_da = NULL, controllato_at = now()
FROM public.vendita_pratiche AS p, public.vendita_categorie AS categoria
WHERE c.pratica_id = p.id
  AND p.stato_pratica = 'inviata'
  AND c.stato_controllo = 'da_controllare'
  AND c.categoria_id = categoria.id
  AND categoria.nome IN ('Assicurazioni', 'Allarmi');

COMMIT;
