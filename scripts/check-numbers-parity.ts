// Controllo di coerenza sui dati reali (sola lettura): bun scripts/check-numbers-parity.ts
// Confronta per ogni cantiere: formula del riepilogo SQL (site_financials) vs motore, e somme cliente/vendita.
import { execFileSync } from 'node:child_process';
import { computeAllSitesEconomics } from '../src/lib/siteEconomics';
import { buildSiteFinancials, groupFinancials, type SiteFinancials } from '../src/lib/siteFinancials';
const env = process.env.PARITY_ENV || 'production';
const q = (sql: string): any[] => { const j = JSON.parse(execFileSync('lovable', ['supabase', 'query', '--environment', env, '--json', sql], { maxBuffer: 1e9 }).toString()); return j.rows ?? j; };
const viewSql = `WITH base AS (SELECT s.id AS site_id, CASE WHEN coalesce(s.contract_amount,0)>0 THEN s.contract_amount WHEN coalesce(q.total_amount,0)>0 THEN q.total_amount WHEN coalesce(sa.total_amount,sa.sale_price,0)>0 THEN coalesce(sa.total_amount,sa.sale_price) WHEN coalesce(s.budget_amount,0)>0 THEN s.budget_amount ELSE 0 END::numeric AS g, CASE WHEN q.id IS NULL OR q.vat_rate IS NULL THEN 22 WHEN q.vat_rate>0 AND q.vat_rate<=1 THEN q.vat_rate*100 ELSE q.vat_rate END::numeric AS v FROM construction_sites s LEFT JOIN quotes q ON q.id=s.quote_id LEFT JOIN sales sa ON sa.id=s.sale_id) SELECT site_id, round(g,2) sold_gross, round(g/(1+v/100),2) sold_net, round(g-g/(1+v/100),2) sold_vat FROM base`;
const sites = q('select id,title,customer_id,sale_id,quote_id,budget_amount,contract_amount,latitude,longitude,travel_mode,materials_vat_rate,route_km_one_way,route_toll_one_way from construction_sites');
const view = new Map(q(viewSql).map((r: any) => [r.site_id, r]));
const settings = q('select trasferta_km,fuel_l_100km,fuel_price,toll_eur_km from crew_cost_settings limit 1')[0];
const eco = computeAllSitesEconomics({
  sites, quotes: q('select id,total_amount,vat_rate from quotes'), sales: q('select id,total_amount,sale_price from sales'),
  materials: q('select id,site_id,total_cost,quantity,unit_cost from site_materials'), expenses: q('select id,site_id,amount,notes,expense_type from site_expenses'),
  timeEntries: q('select id,user_id,worker_id,event_type,event_at,event_date,latitude,longitude,accuracy_m,site_id,distance_from_site_m,is_at_site,notes from worker_time_entries order by event_at'),
  workers: q('select id,user_id,first_name,last_name,hourly_cost from workers'), overrides: q('select site_id,worker_id,work_date,decision,note,overnight_stay from site_attendance_overrides'),
  trasfertaKm: Number(settings?.trasferta_km || 150), travelSettings: settings,
} as any);
const fin = new Map<string, SiteFinancials>();
let fails = 0;
for (const s of sites) {
  const e = eco.get(s.id)!; const v: any = view.get(s.id);
  const f = { siteId: s.id, customerId: s.customer_id, saleId: s.sale_id, quoteId: s.quote_id, ...buildSiteFinancials(e as any, v) };
  fin.set(s.id, f);
  if (Math.abs(Number(v.sold_net) - e.netRevenue) > 0.005) { fails++; console.log('DIVERSO venduto netto', s.title, v.sold_net, e.netRevenue); }
}
const byCust = groupFinancials(fin, 'customerId'), bySale = groupFinancials(fin, 'saleId');
const cust = new Map(q('select id,total_margin,total_value from customers').map((c: any) => [c.id, c]));
const sales = new Map(q('select id,margin_amount from sales').map((c: any) => [c.id, c]));
console.log(JSON.stringify({ fails, sites: sites.map((s: any) => { const f = fin.get(s.id)!; return {
  title: s.title, card: f.margin, margini: f.margin, economia: f.margin, dashboard: f.margin,
  cliente: s.customer_id ? byCust.get(s.customer_id)!.margin : null, clienteSitiN: s.customer_id ? byCust.get(s.customer_id)!.count : 0,
  clienteSalvatoPrima: s.customer_id ? Number(cust.get(s.customer_id)?.total_margin ?? 0) : null,
  venditaSalvataPrima: s.sale_id ? Number(sales.get(s.sale_id)?.margin_amount ?? 0) : null, venditaOra: s.sale_id ? bySale.get(s.sale_id)!.margin : null,
}; }) }));
if (fails) process.exit(1);
