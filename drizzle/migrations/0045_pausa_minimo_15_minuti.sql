CREATE OR REPLACE FUNCTION public.enforce_min_pause_duration()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _start timestamptz;
BEGIN
  IF NEW.event_type <> 'pause_end' THEN
    RETURN NEW;
  END IF;
  -- Le correzioni della direzione restano libere
  IF auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;
  SELECT max(event_at) INTO _start
  FROM public.worker_time_entries
  WHERE user_id = NEW.user_id
    AND event_type = 'pause_start'
    AND event_date = COALESCE(NEW.event_date, (COALESCE(NEW.event_at, now()) AT TIME ZONE 'Europe/Rome')::date);
  IF _start IS NOT NULL AND COALESCE(NEW.event_at, now()) < _start + interval '15 minutes' THEN
    RAISE EXCEPTION 'PAUSA_MINIMA: la pausa deve durare almeno 15 minuti'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.enforce_min_pause_duration() FROM public, anon, authenticated;

CREATE TRIGGER trg_wte_min_pause
BEFORE INSERT ON public.worker_time_entries
FOR EACH ROW EXECUTE FUNCTION public.enforce_min_pause_duration();