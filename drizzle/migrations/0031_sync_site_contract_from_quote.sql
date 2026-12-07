CREATE OR REPLACE FUNCTION public.sync_site_contract_from_quote()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.total_amount IS DISTINCT FROM OLD.total_amount THEN
    UPDATE public.construction_sites
       SET contract_amount = NEW.total_amount
     WHERE quote_id = NEW.id
       AND (contract_amount IS NULL OR contract_amount = OLD.total_amount);
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_sync_site_contract_from_quote ON public.quotes;
CREATE TRIGGER trg_sync_site_contract_from_quote AFTER UPDATE OF total_amount ON public.quotes
FOR EACH ROW EXECUTE FUNCTION public.sync_site_contract_from_quote();
UPDATE public.construction_sites SET contract_amount = 14138.95 WHERE id = '7c4e90e7-fbd4-4d95-bfd1-6729079255f7';