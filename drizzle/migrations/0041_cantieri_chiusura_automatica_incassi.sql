CREATE OR REPLACE FUNCTION public.auto_close_site_when_paid() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_open numeric; v_enabled boolean;
BEGIN
  IF NEW.site_id IS NULL THEN RETURN NEW; END IF;
  SELECT enabled INTO v_enabled FROM public.site_automation_rules WHERE rule_key = 'all_paid_closes_site';
  IF NOT coalesce(v_enabled, false) THEN RETURN NEW; END IF;
  SELECT coalesce(sum(greatest(coalesce(total,0) - coalesce(paid_amount,0), 0)), 0) INTO v_open
    FROM public.customer_invoices WHERE site_id = NEW.site_id;
  IF v_open <= 0.5 THEN
    UPDATE public.construction_sites SET phase = 'chiuso'
      WHERE id = NEW.site_id AND phase IN ('finito','da_fatturare');
    IF FOUND THEN
      INSERT INTO public.site_automation_log (rule_key, site_id, details) VALUES ('all_paid_closes_site', NEW.site_id, 'Fatture incassate: cantiere chiuso');
    END IF;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.auto_close_site_when_paid() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER trg_auto_close_site_when_paid AFTER INSERT OR UPDATE OF paid_amount, status, total ON public.customer_invoices
FOR EACH ROW EXECUTE FUNCTION public.auto_close_site_when_paid();
UPDATE public.site_automation_rules SET label = 'Preventivo accettato → nasce la card cantiere (sempre attiva, già presente)' WHERE rule_key = 'quote_accepted_creates_site';