CREATE VIEW public.customer_financials WITH (security_invoker = true) AS
SELECT s.customer_id,
  count(*) AS site_count,
  round(sum(f.sold_net), 2) AS sold_net,
  round(sum(f.sold_vat), 2) AS sold_vat,
  round(sum(f.sold_gross), 2) AS sold_gross,
  round(sum(f.invoiced_total), 2) AS invoiced_total,
  round(sum(f.collected_total), 2) AS collected_total,
  round(sum(f.to_collect), 2) AS to_collect
FROM public.site_financials f
JOIN public.construction_sites s ON s.id = f.site_id
WHERE s.customer_id IS NOT NULL
GROUP BY s.customer_id;
GRANT SELECT ON public.customer_financials TO authenticated;