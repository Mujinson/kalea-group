CREATE OR REPLACE FUNCTION public.sync_site_contract_from_quote()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.total_amount IS DISTINCT FROM OLD.total_amount THEN
    UPDATE public.construction_sites SET contract_amount = NEW.total_amount
     WHERE quote_id = NEW.id AND (contract_amount IS NULL OR contract_amount = OLD.total_amount);
    UPDATE public.sales SET total_amount = NEW.total_amount
     WHERE quote_id = NEW.id AND (total_amount IS NULL OR total_amount = OLD.total_amount);
  END IF;
  RETURN NEW;
END $$;
UPDATE public.sales SET total_amount = 14138.95 WHERE id = 'ce163fb3-bc6d-48e5-9fc3-a11477f95d0d';