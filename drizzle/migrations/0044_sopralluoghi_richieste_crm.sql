ALTER TABLE public.landing_requests
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'nuova',
  ADD COLUMN IF NOT EXISTS address text,
  ADD COLUMN IF NOT EXISTS surface_sqm numeric,
  ADD COLUMN IF NOT EXISTS preferred_time text,
  ADD COLUMN IF NOT EXISTS language text,
  ADD COLUMN IF NOT EXISTS source_page text,
  ADD COLUMN IF NOT EXISTS scheduled_at timestamptz,
  ADD COLUMN IF NOT EXISTS internal_notes text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.landing_requests
  ADD CONSTRAINT landing_requests_status_check
  CHECK (status IN ('nuova','contattato','fissato','eseguito','annullata'));

CREATE INDEX IF NOT EXISTS landing_requests_status_created_idx ON public.landing_requests (status, created_at DESC, id);
CREATE INDEX IF NOT EXISTS landing_requests_lead_id_idx ON public.landing_requests (lead_id);

GRANT SELECT, UPDATE ON public.landing_requests TO authenticated;
GRANT ALL ON public.landing_requests TO service_role;

ALTER TABLE public.landing_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view survey requests" ON public.landing_requests
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can update survey requests" ON public.landing_requests
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));