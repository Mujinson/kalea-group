-- Helper SQL coerente con resolveSiteDates() in src/lib/planner.ts
CREATE OR REPLACE FUNCTION public.resolve_site_window(
  _status text,
  _start_date date,
  _end_date date,
  _planned_start_date date,
  _planned_end_date date,
  OUT eff_start date,
  OUT eff_end date
)
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $$
DECLARE
  v_done boolean;
BEGIN
  v_done := lower(coalesce(_status, '')) IN ('completato', 'chiuso', 'completed', 'closed', 'archiviato');
  IF v_done THEN
    eff_start := COALESCE(_start_date, _planned_start_date);
    eff_end   := COALESCE(_end_date, _planned_end_date, eff_start);
  ELSE
    eff_start := COALESCE(_planned_start_date, _start_date);
    eff_end   := COALESCE(_planned_end_date, _end_date, eff_start);
  END IF;
  IF eff_start IS NOT NULL AND eff_end IS NOT NULL AND eff_end < eff_start THEN
    eff_end := eff_start;
  END IF;
END;
$$;

-- Trigger di propagazione: quando cambiano le date del cantiere, aggiorna le assegnazioni full-period
CREATE OR REPLACE FUNCTION public.sync_site_dates_to_assignments()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  old_win record;
  new_win record;
BEGIN
  IF (OLD.start_date IS NOT DISTINCT FROM NEW.start_date)
     AND (OLD.end_date IS NOT DISTINCT FROM NEW.end_date)
     AND (OLD.planned_start_date IS NOT DISTINCT FROM NEW.planned_start_date)
     AND (OLD.planned_end_date IS NOT DISTINCT FROM NEW.planned_end_date)
     AND (OLD.status IS NOT DISTINCT FROM NEW.status)
  THEN
    RETURN NEW;
  END IF;

  SELECT * INTO old_win FROM public.resolve_site_window(
    OLD.status, OLD.start_date, OLD.end_date, OLD.planned_start_date, OLD.planned_end_date
  );
  SELECT * INTO new_win FROM public.resolve_site_window(
    NEW.status, NEW.start_date, NEW.end_date, NEW.planned_start_date, NEW.planned_end_date
  );

  IF new_win.eff_start IS NULL OR new_win.eff_end IS NULL THEN
    RETURN NEW;
  END IF;

  IF new_win.eff_start IS NOT DISTINCT FROM old_win.eff_start
     AND new_win.eff_end IS NOT DISTINCT FROM old_win.eff_end
  THEN
    RETURN NEW;
  END IF;

  -- Aggiorna crew_assignments che coprivano l'intera vecchia finestra (o corrispondevano alle vecchie date)
  UPDATE public.crew_assignments
     SET start_date = new_win.eff_start,
         end_date   = new_win.eff_end,
         updated_at = now()
   WHERE site_id = NEW.id
     AND (
       (old_win.eff_start IS NULL AND old_win.eff_end IS NULL)
       OR (
         start_date IN (old_win.eff_start, OLD.start_date, OLD.planned_start_date)
         AND end_date IN (old_win.eff_end, OLD.end_date, OLD.planned_end_date)
       )
     );

  -- Aggiorna site_workers attivi che non hanno date parziali personalizzate
  UPDATE public.site_workers
     SET start_date = new_win.eff_start,
         end_date   = new_win.eff_end
   WHERE site_id = NEW.id
     AND is_active = true
     AND (
       (start_date IS NULL AND end_date IS NULL)
       OR (
         (start_date IS NULL OR start_date IN (old_win.eff_start, OLD.start_date, OLD.planned_start_date))
         AND (end_date IS NULL OR end_date IN (old_win.eff_end, OLD.end_date, OLD.planned_end_date))
       )
     );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_site_dates_to_assignments ON public.construction_sites;
CREATE TRIGGER trg_sync_site_dates_to_assignments
  AFTER UPDATE OF start_date, end_date, planned_start_date, planned_end_date, status
  ON public.construction_sites
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_site_dates_to_assignments();

-- Accesso in sola lettura per gli operai alle proprie squadre e assegnazioni di squadra
DROP POLICY IF EXISTS "workers read own crew_members" ON public.crew_members;
CREATE POLICY "workers read own crew_members"
  ON public.crew_members
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.workers w
       WHERE w.id = crew_members.worker_id
         AND w.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "workers read own crews" ON public.crews;
CREATE POLICY "workers read own crews"
  ON public.crews
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
        FROM public.crew_members cm
        JOIN public.workers w ON w.id = cm.worker_id
       WHERE cm.crew_id = crews.id
         AND w.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "workers read own crew_assignments" ON public.crew_assignments;
CREATE POLICY "workers read own crew_assignments"
  ON public.crew_assignments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
        FROM public.crew_members cm
        JOIN public.workers w ON w.id = cm.worker_id
       WHERE cm.crew_id = crew_assignments.crew_id
         AND w.user_id = auth.uid()
    )
  );