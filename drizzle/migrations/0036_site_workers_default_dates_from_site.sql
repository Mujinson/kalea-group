ALTER TABLE public.site_workers ALTER COLUMN start_date DROP DEFAULT;

CREATE OR REPLACE FUNCTION public.site_workers_fill_defaults()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE w record;
BEGIN
  IF NEW.worker_id IS NOT NULL THEN
    SELECT user_id INTO NEW.worker_user_id FROM public.workers WHERE id = NEW.worker_id;
  END IF;
  IF NEW.start_date IS NULL THEN
    SELECT r.eff_start, r.eff_end INTO w FROM public.construction_sites s,
      LATERAL public.resolve_site_window(s.status, s.start_date, s.end_date, s.planned_start_date, s.planned_end_date) r
     WHERE s.id = NEW.site_id;
    NEW.start_date := COALESCE(w.eff_start, CURRENT_DATE);
    IF NEW.end_date IS NULL THEN NEW.end_date := w.eff_end; END IF;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER trg_site_workers_fill_defaults BEFORE INSERT ON public.site_workers
FOR EACH ROW EXECUTE FUNCTION public.site_workers_fill_defaults();