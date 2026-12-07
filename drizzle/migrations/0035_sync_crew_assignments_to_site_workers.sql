ALTER TABLE public.site_workers ADD COLUMN IF NOT EXISTS source_crew_assignment_id uuid REFERENCES public.crew_assignments(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_site_workers_source_ca ON public.site_workers(source_crew_assignment_id);

CREATE OR REPLACE FUNCTION public.add_crew_worker_to_site(_ca public.crew_assignments, _worker_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.site_workers WHERE site_id=_ca.site_id AND worker_id=_worker_id AND is_active) THEN RETURN; END IF;
  INSERT INTO public.site_workers(site_id, worker_id, worker_user_id, worker_role, start_date, end_date, is_active, source_crew_assignment_id)
  SELECT _ca.site_id, w.id, w.user_id, 'operaio', _ca.start_date, _ca.end_date, true, _ca.id
  FROM public.workers w WHERE w.id=_worker_id AND w.deleted_at IS NULL;
END $$;

CREATE OR REPLACE FUNCTION public.sync_crew_assignment_workers()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE m record;
BEGIN
  IF TG_OP='INSERT' OR (TG_OP='UPDATE' AND (NEW.crew_id IS DISTINCT FROM OLD.crew_id OR NEW.site_id IS DISTINCT FROM OLD.site_id)) THEN
    IF TG_OP='UPDATE' THEN DELETE FROM public.site_workers WHERE source_crew_assignment_id=NEW.id; END IF;
    FOR m IN SELECT worker_id FROM public.crew_members WHERE crew_id=NEW.crew_id LOOP
      PERFORM public.add_crew_worker_to_site(NEW, m.worker_id);
    END LOOP;
  ELSIF TG_OP='UPDATE' THEN
    UPDATE public.site_workers SET start_date=NEW.start_date, end_date=NEW.end_date, updated_at=now()
     WHERE source_crew_assignment_id=NEW.id;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER trg_sync_crew_assignment_workers AFTER INSERT OR UPDATE ON public.crew_assignments
FOR EACH ROW EXECUTE FUNCTION public.sync_crew_assignment_workers();

CREATE OR REPLACE FUNCTION public.sync_crew_member_sites()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE ca public.crew_assignments;
BEGIN
  IF TG_OP='INSERT' THEN
    FOR ca IN SELECT * FROM public.crew_assignments WHERE crew_id=NEW.crew_id AND end_date >= CURRENT_DATE LOOP
      PERFORM public.add_crew_worker_to_site(ca, NEW.worker_id);
    END LOOP;
    RETURN NEW;
  ELSE
    DELETE FROM public.site_workers sw USING public.crew_assignments a
     WHERE sw.source_crew_assignment_id=a.id AND a.crew_id=OLD.crew_id AND sw.worker_id=OLD.worker_id AND a.end_date >= CURRENT_DATE;
    RETURN OLD;
  END IF;
END $$;

CREATE TRIGGER trg_sync_crew_member_sites AFTER INSERT OR DELETE ON public.crew_members
FOR EACH ROW EXECUTE FUNCTION public.sync_crew_member_sites();

REVOKE EXECUTE ON FUNCTION public.add_crew_worker_to_site(public.crew_assignments, uuid) FROM public, anon, authenticated;

DO $$ DECLARE ca public.crew_assignments; m record; BEGIN
  FOR ca IN SELECT * FROM public.crew_assignments WHERE end_date >= CURRENT_DATE LOOP
    FOR m IN SELECT worker_id FROM public.crew_members WHERE crew_id=ca.crew_id LOOP
      PERFORM public.add_crew_worker_to_site(ca, m.worker_id);
    END LOOP;
  END LOOP;
END $$;