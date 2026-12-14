CREATE OR REPLACE FUNCTION public.sync_site_phase_status() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.phase IS NOT NULL AND (TG_OP = 'INSERT' OR NEW.phase IS DISTINCT FROM OLD.phase) THEN
    NEW.status := CASE NEW.phase WHEN 'programmato' THEN 'pianificato' WHEN 'materiale_ordinato' THEN 'pianificato'
      WHEN 'in_corso' THEN 'in_corso' WHEN 'sospeso' THEN 'in_corso' WHEN 'annullato' THEN 'annullato' ELSE 'completato' END;
  ELSIF TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status THEN
    NEW.phase := CASE NEW.status WHEN 'pianificato' THEN 'programmato' WHEN 'in_corso' THEN 'in_corso'
      WHEN 'completato' THEN 'finito' WHEN 'annullato' THEN 'annullato' ELSE NEW.phase END;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_sync_site_phase_status BEFORE INSERT OR UPDATE OF phase, status ON public.construction_sites
FOR EACH ROW EXECUTE FUNCTION public.sync_site_phase_status();