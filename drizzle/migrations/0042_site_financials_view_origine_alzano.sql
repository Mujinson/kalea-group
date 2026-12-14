ALTER TABLE public.site_rate_settings ALTER COLUMN transport_origin SET DEFAULT 'Alzano Lombardo (BG)';
UPDATE public.site_rate_settings SET transport_origin = 'Alzano Lombardo (BG)' WHERE transport_origin = 'Desenzano del Garda (BS)';

CREATE VIEW public.site_financials WITH (security_invoker = true) AS
WITH base AS (
  SELECT s.id AS site_id,
    CASE
      WHEN coalesce(s.contract_amount,0) > 0 THEN s.contract_amount
      WHEN coalesce(q.total_amount,0) > 0 THEN q.total_amount
      WHEN coalesce(sa.total_amount, sa.sale_price, 0) > 0 THEN coalesce(sa.total_amount, sa.sale_price)
      WHEN coalesce(s.budget_amount,0) > 0 THEN s.budget_amount
      ELSE 0 END::numeric AS sold_gross,
    CASE
      WHEN q.id IS NULL OR q.vat_rate IS NULL THEN 22
      WHEN q.vat_rate > 0 AND q.vat_rate <= 1 THEN q.vat_rate * 100
      ELSE q.vat_rate END::numeric AS vat_rate
  FROM public.construction_sites s
  LEFT JOIN public.quotes q ON q.id = s.quote_id
  LEFT JOIN public.sales sa ON sa.id = s.sale_id
)
SELECT b.site_id,
  round(b.sold_gross, 2) AS sold_gross,
  b.vat_rate,
  round(b.sold_gross / (1 + b.vat_rate / 100), 2) AS sold_net,
  round(b.sold_gross - b.sold_gross / (1 + b.vat_rate / 100), 2) AS sold_vat,
  coalesce(i.invoiced_total, 0) AS invoiced_total,
  coalesce(i.collected_total, 0) AS collected_total,
  coalesce(i.outstanding_total, 0) AS outstanding_total,
  greatest(round(b.sold_gross, 2) - coalesce(i.collected_total, 0), 0) AS to_collect,
  coalesce(i.invoice_count, 0) AS invoice_count
FROM base b
LEFT JOIN public.site_invoicing i ON i.site_id = b.site_id;
GRANT SELECT ON public.site_financials TO authenticated;