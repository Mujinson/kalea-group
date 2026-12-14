import { supabase } from '@/integrations/supabase/client';
import { fetchAllRows } from '@/lib/fetchAllRows';
import { computeAllSitesEconomics, type AttendanceOverrideRow, type SiteEconomicsResult } from '@/lib/siteEconomics';

/**
 * UN NUMERO, UN POSTO: unico caricatore dei numeri cantiere.
 * Costi/utile dal motore siteEconomics; fatturato/incassato dalla vista site_invoicing.
 * Ogni pagina che mostra venduto, costi, utile o incassi di un cantiere passa da qui.
 */
export interface SiteFinancials {
  siteId: string;
  sold: number;
  materials: number;
  labor: number;
  otherExpenses: number;
  plannedExpenses: number;
  totalCost: number;
  margin: number;
  marginPct: number;
  invoiced: number;
  collected: number;
  outstanding: number;
  toCollect: number;
  eco: SiteEconomicsResult & { isTravel: boolean; distanceFromOriginKm: number | null; contractAmount: number };
}

export function buildSiteFinancials(
  eco: SiteFinancials['eco'],
  inv?: { invoiced_total?: number | string | null; collected_total?: number | string | null } | null,
): Omit<SiteFinancials, 'siteId'> {
  const invoiced = Number(inv?.invoiced_total || 0);
  const collected = Number(inv?.collected_total || 0);
  const otherExpenses = Math.max(0, eco.totalCost - eco.materialsCost - eco.laborCost);
  return {
    sold: eco.revenue,
    materials: eco.materialsCost,
    labor: eco.laborCost,
    otherExpenses,
    plannedExpenses: eco.plannedExpenses,
    totalCost: eco.totalCost,
    margin: eco.margin,
    marginPct: eco.marginPct,
    invoiced,
    collected,
    outstanding: Math.max(0, invoiced - collected),
    toCollect: Math.max(0, eco.revenue - collected),
    eco,
  };
}

export async function loadSitesFinancials(): Promise<Map<string, SiteFinancials>> {
  const [sites, quotesRes, salesRes, mats, exp, workers, overrides, settings, invoicing, timeEntries] = await Promise.all([
    supabase.from('construction_sites').select('id, budget_amount, contract_amount, sale_id, quote_id, latitude, longitude, travel_mode, materials_vat_rate, route_km_one_way, route_toll_one_way'),
    supabase.from('quotes').select('id, total_amount, vat_rate'),
    supabase.from('sales').select('id, total_amount, sale_price'),
    fetchAllRows(supabase.from('site_materials').select('id, site_id, total_cost, quantity, unit_cost').order('id')),
    fetchAllRows(supabase.from('site_expenses').select('id, site_id, amount, notes, expense_type').order('id')),
    supabase.from('workers').select('id, user_id, first_name, last_name, hourly_cost'),
    supabase.from('site_attendance_overrides').select('site_id, worker_id, work_date, decision, note, overnight_stay'),
    supabase.from('crew_cost_settings').select('trasferta_km, fuel_l_100km, fuel_price, toll_eur_km').limit(1).maybeSingle(),
    supabase.from('site_invoicing' as any).select('site_id, invoiced_total, collected_total'),
    fetchAllRows(
      supabase
        .from('worker_time_entries')
        .select('id, user_id, worker_id, event_type, event_at, event_date, latitude, longitude, accuracy_m, site_id, distance_from_site_m, is_at_site, notes')
        .order('event_at', { ascending: true }),
    ),
  ]);
  if (sites.error) throw sites.error;

  const ecoMap = computeAllSitesEconomics({
    sites: (sites.data || []) as any[],
    quotes: (quotesRes.data || []) as any[],
    sales: (salesRes.data || []) as any[],
    materials: (mats || []) as any[],
    expenses: (exp || []) as any[],
    timeEntries: (timeEntries || []) as any[],
    workers: (workers.data || []) as any[],
    overrides: (overrides.data || []) as AttendanceOverrideRow[],
    trasfertaKm: Number(settings.data?.trasferta_km || 150),
    travelSettings: settings.data
      ? { fuel_l_100km: settings.data.fuel_l_100km, fuel_price: settings.data.fuel_price, toll_eur_km: settings.data.toll_eur_km }
      : null,
  });
  const invBySite = new Map(((invoicing.data || []) as any[]).map((r) => [r.site_id, r]));
  const out = new Map<string, SiteFinancials>();
  for (const [siteId, eco] of ecoMap) out.set(siteId, { siteId, ...buildSiteFinancials(eco, invBySite.get(siteId)) });
  return out;
}
