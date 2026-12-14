ALTER TABLE public.construction_sites ADD COLUMN IF NOT EXISTS phase text, ADD COLUMN IF NOT EXISTS manager_id uuid, ADD COLUMN IF NOT EXISTS archived_at timestamptz;
ALTER TABLE public.construction_sites ADD CONSTRAINT construction_sites_phase_chk CHECK (phase IS NULL OR phase IN ('programmato','materiale_ordinato','in_corso','sospeso','finito','da_fatturare','chiuso','annullato'));
UPDATE public.construction_sites SET phase = CASE status::text WHEN 'pianificato' THEN 'programmato' WHEN 'in_corso' THEN 'in_corso' WHEN 'completato' THEN 'finito' WHEN 'annullato' THEN 'annullato' ELSE NULL END WHERE phase IS NULL;

CREATE OR REPLACE FUNCTION public.sync_site_phase_status() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.phase IS DISTINCT FROM OLD.phase AND NEW.phase IS NOT NULL THEN
    NEW.status := (CASE NEW.phase WHEN 'programmato' THEN 'pianificato' WHEN 'materiale_ordinato' THEN 'pianificato'
      WHEN 'in_corso' THEN 'in_corso' WHEN 'sospeso' THEN 'in_corso' WHEN 'annullato' THEN 'annullato' ELSE 'completato' END)::text::public.construction_sites_status_placeholder;
  END IF;
  RETURN NEW;
END $$;
DROP FUNCTION public.sync_site_phase_status();

ALTER TABLE public.site_media ADD COLUMN IF NOT EXISTS photo_phase text CHECK (photo_phase IS NULL OR photo_phase IN ('prima','durante','dopo')), ADD COLUMN IF NOT EXISTS is_cover boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS archived_at timestamptz;
ALTER TABLE public.site_attachments ADD COLUMN IF NOT EXISTS archived_at timestamptz;

CREATE TABLE public.site_rate_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  normal_daily_rate numeric NOT NULL DEFAULT 260,
  travel_daily_rate numeric NOT NULL DEFAULT 350,
  standard_day_hours numeric NOT NULL DEFAULT 8,
  indoor_install_eur_sqm numeric NOT NULL DEFAULT 9,
  underlay_eur_sqm numeric NOT NULL DEFAULT 1.5,
  transport_eur_km numeric NOT NULL DEFAULT 2,
  transport_free_km numeric NOT NULL DEFAULT 50,
  transport_origin text NOT NULL DEFAULT 'Desenzano del Garda (BS)',
  material_cost_factor numeric NOT NULL DEFAULT 0.45,
  kronos_cost_factor numeric NOT NULL DEFAULT 0.36,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.site_rate_settings DEFAULT VALUES;

CREATE TABLE public.site_automation_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_key text NOT NULL UNIQUE,
  label text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.site_automation_rules (rule_key, label) VALUES
 ('quote_accepted_creates_site','Preventivo accettato → nasce la card cantiere'),
 ('finish_requires_after_photos','Per passare a Finito servono foto DOPO e verbale di fine lavori'),
 ('finished_creates_invoice_todo','Finito → attività "emetti fattura" in Da fare'),
 ('all_paid_closes_site','Tutte le fatture incassate → Chiuso');

CREATE TABLE public.site_automation_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_key text NOT NULL,
  site_id uuid REFERENCES public.construction_sites(id),
  details text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.crew_schedule_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL CHECK (event_type IN ('pioggia','ferie','malattia','subappalto')),
  worker_id uuid,
  crew_id uuid,
  site_id uuid REFERENCES public.construction_sites(id),
  start_date date NOT NULL,
  end_date date NOT NULL,
  notes text,
  archived_at timestamptz,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date)
);

ALTER TABLE public.site_rate_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_automation_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crew_schedule_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin all" ON public.site_rate_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin all" ON public.site_automation_rules FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin all" ON public.site_automation_log FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin all" ON public.crew_schedule_events FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
GRANT SELECT, INSERT, UPDATE ON public.site_rate_settings, public.site_automation_rules, public.site_automation_log, public.crew_schedule_events TO authenticated;

CREATE VIEW public.site_invoicing WITH (security_invoker = true) AS
SELECT ci.site_id,
  round(sum(coalesce(ci.total,0))::numeric,2) AS invoiced_total,
  round(sum(least(coalesce(ci.paid_amount,0), coalesce(ci.total,0)))::numeric,2) AS collected_total,
  round(sum(greatest(coalesce(ci.total,0) - coalesce(ci.paid_amount,0),0))::numeric,2) AS outstanding_total,
  count(*) AS invoice_count
FROM public.customer_invoices ci
WHERE ci.site_id IS NOT NULL
GROUP BY ci.site_id;
GRANT SELECT ON public.site_invoicing TO authenticated;