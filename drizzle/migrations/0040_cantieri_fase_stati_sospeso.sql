CREATE OR REPLACE FUNCTION public.site_status_to_phase(s text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE lower(coalesce(s,''))
    WHEN 'pianificato' THEN 'programmato' WHEN 'programmato' THEN 'programmato' WHEN 'da_iniziare' THEN 'programmato'
    WHEN 'in_corso' THEN 'in_corso' WHEN 'attivo' THEN 'in_corso' WHEN 'meta_lavori' THEN 'in_corso' WHEN 'iniziato' THEN 'in_corso'
    WHEN 'sospeso' THEN 'sospeso' WHEN 'in_pausa' THEN 'sospeso'
    WHEN 'completato' THEN 'finito' WHEN 'finito' THEN 'finito' WHEN 'chiuso' THEN 'chiuso'
    WHEN 'annullato' THEN 'annullato' ELSE NULL END $$;
CREATE OR REPLACE FUNCTION public.sync_site_phase_status() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.phase IS NOT NULL AND (TG_OP = 'INSERT' OR NEW.phase IS DISTINCT FROM OLD.phase) THEN
    NEW.status := CASE NEW.phase WHEN 'programmato' THEN 'pianificato' WHEN 'materiale_ordinato' THEN 'pianificato'
      WHEN 'in_corso' THEN (CASE WHEN NEW.status = 'meta_lavori' THEN 'meta_lavori' ELSE 'in_corso' END)
      WHEN 'sospeso' THEN 'sospeso' WHEN 'annullato' THEN 'annullato' ELSE 'completato' END;
  ELSIF TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status THEN
    NEW.phase := coalesce(public.site_status_to_phase(NEW.status), NEW.phase);
  END IF;
  RETURN NEW;
END $$;
UPDATE public.construction_sites SET phase = public.site_status_to_phase(status) WHERE phase IS NULL OR (phase = 'in_corso' AND status = 'sospeso');