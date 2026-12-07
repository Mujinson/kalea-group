CREATE TABLE public.assistant_pending_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  tool text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  summary text NOT NULL,
  before_values jsonb,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);
GRANT SELECT ON public.assistant_pending_actions TO authenticated;
GRANT ALL ON public.assistant_pending_actions TO service_role;
ALTER TABLE public.assistant_pending_actions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own pending actions" ON public.assistant_pending_actions FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.site_start_reminders_sent (
  site_id uuid NOT NULL,
  start_date date NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (site_id, start_date)
);
GRANT ALL ON public.site_start_reminders_sent TO service_role;
ALTER TABLE public.site_start_reminders_sent ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.site_phases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES public.construction_sites(id) ON DELETE CASCADE,
  name text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  depends_on uuid REFERENCES public.site_phases(id) ON DELETE SET NULL,
  sort integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_phases TO authenticated;
GRANT ALL ON public.site_phases TO service_role;
ALTER TABLE public.site_phases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "phases read" ON public.site_phases FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'ibrido') OR public.has_role(auth.uid(),'commerciale'));
CREATE POLICY "phases admin write" ON public.site_phases FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));