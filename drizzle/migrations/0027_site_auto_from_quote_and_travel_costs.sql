ALTER TABLE public.construction_sites
  ADD COLUMN IF NOT EXISTS contract_amount numeric,
  ADD COLUMN IF NOT EXISTS route_km_one_way numeric,
  ADD COLUMN IF NOT EXISTS route_toll_one_way numeric,
  ADD COLUMN IF NOT EXISTS route_calculated_at timestamptz;

ALTER TABLE public.site_attendance_overrides
  ADD COLUMN IF NOT EXISTS overnight_stay boolean;

CREATE OR REPLACE FUNCTION public.create_site_from_accepted_quote()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_site_id uuid;
  v_salesperson_id uuid;
  v_start date;
  v_end date;
  v_net_amount numeric;
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status
     AND lower(NEW.status) IN ('accettato','accepted','approved','approvato','converted','convertito','vinto','won')
     AND NEW.site_id IS NULL
  THEN
    v_net_amount := CASE
      WHEN COALESCE(NEW.vat_included, true) AND COALESCE(NEW.vat_amount, 0) > 0
        THEN GREATEST(0, COALESCE(NEW.total_amount, 0) - COALESCE(NEW.vat_amount, 0))
      ELSE COALESCE(NEW.total_amount, 0)
    END;

    SELECT id INTO v_site_id FROM public.construction_sites WHERE quote_id = NEW.id LIMIT 1;
    IF v_site_id IS NOT NULL THEN
      NEW.site_id := v_site_id;
      UPDATE public.construction_sites
         SET contract_amount = COALESCE(contract_amount, NULLIF(v_net_amount, 0))
       WHERE id = v_site_id;
      RETURN NEW;
    END IF;

    SELECT s.id INTO v_salesperson_id
      FROM public.salespeople s
      JOIN public.customers c ON c.assigned_salesperson_id = s.id
     WHERE c.id = NEW.customer_id LIMIT 1;

    BEGIN
      v_start := NULLIF(NEW.quote_data->>'dataInizioLavori','')::date;
    EXCEPTION WHEN others THEN v_start := NULL; END;
    BEGIN
      v_end := NULLIF(NEW.quote_data->>'dataFineLavori','')::date;
    EXCEPTION WHEN others THEN v_end := NULL; END;

    INSERT INTO public.construction_sites (
      title, project_name, customer_id, lead_id, quote_id, salesperson_id,
      address, city, province, postal_code, country, status, priority,
      estimated_hours, planned_start_date, planned_end_date, notes, contract_amount
    ) VALUES (
      COALESCE(NEW.project_name, NEW.subject, 'Cantiere da preventivo ' || COALESCE(NEW.quote_number,'')),
      NEW.project_name, NEW.customer_id, NEW.lead_id, NEW.id, v_salesperson_id,
      NEW.site_address, NEW.site_city, NEW.site_province, NEW.site_postal_code, NEW.site_country,
      'pianificato', 'media', NULL,
      COALESCE(v_start, CURRENT_DATE), v_end, NEW.notes, NULLIF(v_net_amount, 0)
    ) RETURNING id INTO v_site_id;

    NEW.site_id := v_site_id;
  END IF;
  RETURN NEW;
END;
$function$;