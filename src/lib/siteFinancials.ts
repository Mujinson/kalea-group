import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase as browserClient } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { fetchAllRows } from '@/lib/fetchAllRows';
import { classifyOutcome, computeAllSitesEconomics, type EconomicsOutcome, type SiteRates, type AttendanceOverrideRow, type SiteEconomicsResult } from '@/lib/siteEconomics';

/**
 * UN NUMERO, UN POSTO: unico caricatore dei numeri cantiere.
 * Costi dal motore siteEconomics; venduto netto/IVA, fatturato e incassato dalla vista site_financials.
 * Utile e margine si calcolano sul venduto NETTO.
 * Ogni pagina che mostra venduto, costi, utile o incassi di un cantiere passa da qui.
 */
export interface SiteFinancials {
  siteId: string;
  customerId?: string | null;
  saleId?: string | null;
  quoteId?: string | null;
  /** Venduto NETTO (imponibile): numero principale. */
  sold: number;
  soldVat: number;
  soldGross: number;
  materials: number;
  labor: number;
  otherExpenses: number;
  plannedExpenses: number;
  totalCost: number;
  margin: number;
  marginPct: number;
  outcome: EconomicsOutcome;
  marginWithPlanned: number;
  outcomeWithPlanned: EconomicsOutcome;
  invoiced: number;
  collected: number;
  outstanding: number;
  toCollect: number;
  eco: SiteEconomicsResult & { isTravel: boolean; distanceFromOriginKm: number | null; contractAmount: number };
}

export function buildSiteFinancials(
  eco: SiteFinancials['eco'],
  inv?: {
    invoiced_total?: number | string | null; collected_total?: number | string | null;
    sold_net?: number | string | null; sold_vat?: number | string | null; sold_gross?: number | string | null;
  } | null,
): Omit<SiteFinancials, 'siteId'> {
  const invoiced = Number(inv?.invoiced_total || 0);
  const collected = Number(inv?.collected_total || 0);
  const otherExpenses = Math.max(0, eco.totalCost - eco.materialsCost - eco.laborCost);
  // Venduto dalla vista site_financials (stessa formula del motore); utile sul NETTO.
  const sold = inv?.sold_net != null ? Number(inv.sold_net) : eco.netRevenue;
  const soldGross = inv?.sold_gross != null ? Number(inv.sold_gross) : eco.revenue;
  const soldVat = inv?.sold_vat != null ? Number(inv.sold_vat) : Math.round((soldGross - sold) * 100) / 100;
  const margin = Math.round((sold - eco.netTotalCost) * 100) / 100;
  return {
    sold,
    soldVat,
    soldGross,
    materials: eco.materialsCost,
    labor: eco.laborCost,
    otherExpenses,
    plannedExpenses: eco.plannedExpenses,
    totalCost: eco.totalCost,
    margin,
    marginPct: sold > 0 ? (margin / sold) * 100 : 0,
    outcome: classifyOutcome(margin),
    marginWithPlanned: Math.round((margin - eco.plannedExpenses) * 100) / 100,
    outcomeWithPlanned: classifyOutcome(margin - eco.plannedExpenses),
    invoiced,
    collected,
    outstanding: Math.max(0, invoiced - collected),
    toCollect: Math.max(0, soldGross - collected),
    eco,
  };
}

/** Tariffe Kalēa modificabili da Impostazioni (site_rate_settings). */
export async function loadSiteRates(supabase: SupabaseClient<Database> = browserClient): Promise<SiteRates | null> {
  const { data } = await supabase.from('site_rate_settings' as any).select('normal_daily_rate, travel_daily_rate, standard_day_hours').limit(1).maybeSingle();
  const d = data as any;
  return d ? { normalDailyRate: Number(d.normal_daily_rate), travelDailyRate: Number(d.travel_daily_rate), standardDayHours: Number(d.standard_day_hours) } : null;
}

/** Il client è quello del browser, oppure quello del chiamante quando i numeri servono all'app per telefono. */
export async function loadSitesFinancials(supabase: SupabaseClient<Database> = browserClient): Promise<Map<string, SiteFinancials>> {
  const [sites, quotesRes, salesRes, mats, exp, workers, overrides, settings, invoicing, timeEntries, rates] = await Promise.all([
    supabase.from('construction_sites').select('id, customer_id, budget_amount, contract_amount, sale_id, quote_id, latitude, longitude, travel_mode, materials_vat_rate, route_km_one_way, route_toll_one_way'),
    supabase.from('quotes').select('id, total_amount, vat_rate'),
    supabase.from('sales').select('id, total_amount, sale_price'),
    fetchAllRows(supabase.from('site_materials').select('id, site_id, total_cost, quantity, unit_cost').order('id')),
    fetchAllRows(supabase.from('site_expenses').select('id, site_id, amount, notes, expense_type').order('id')),
    supabase.from('workers').select('id, user_id, first_name, last_name, hourly_cost'),
    supabase.from('site_attendance_overrides').select('site_id, worker_id, work_date, decision, note, overnight_stay'),
    supabase.from('crew_cost_settings').select('trasferta_km, fuel_l_100km, fuel_price, toll_eur_km').limit(1).maybeSingle(),
    supabase.from('site_financials' as any).select('site_id, sold_net, sold_vat, sold_gross, invoiced_total, collected_total'),
    fetchAllRows(
      supabase
        .from('worker_time_entries')
        .select('id, user_id, worker_id, event_type, event_at, event_date, latitude, longitude, accuracy_m, site_id, distance_from_site_m, is_at_site, notes')
        .order('event_at', { ascending: true }),
    ),
    loadSiteRates(supabase),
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
    rates,
    trasfertaKm: Number(settings.data?.trasferta_km || 150),
    travelSettings: settings.data
      ? { fuel_l_100km: settings.data.fuel_l_100km, fuel_price: settings.data.fuel_price, toll_eur_km: settings.data.toll_eur_km }
      : null,
  });
  const invBySite = new Map(((invoicing.data || []) as any[]).map((r) => [r.site_id, r]));
  const out = new Map<string, SiteFinancials>();
  const siteById = new Map(((sites.data || []) as any[]).map((x) => [x.id, x]));
  for (const [siteId, eco] of ecoMap) {
    const st = siteById.get(siteId);
    out.set(siteId, { siteId, customerId: st?.customer_id ?? null, saleId: st?.sale_id ?? null, quoteId: st?.quote_id ?? null, ...buildSiteFinancials(eco, invBySite.get(siteId)) });
  }
  return out;
}

export interface FinancialsTotal {
  count: number; sold: number; soldVat: number; soldGross: number; totalCost: number;
  margin: number; marginPct: number; invoiced: number; collected: number; toCollect: number;
}

/** Somma righe della fonte unica: cliente, vendite, dashboard non ricalcolano mai. */
export function sumFinancials(rows: Iterable<SiteFinancials>): FinancialsTotal {
  const t = { count: 0, sold: 0, soldVat: 0, soldGross: 0, totalCost: 0, margin: 0, invoiced: 0, collected: 0, toCollect: 0 };
  for (const f of rows) {
    t.count++; t.sold += f.sold; t.soldVat += f.soldVat; t.soldGross += f.soldGross; t.totalCost += f.totalCost;
    t.margin += f.margin; t.invoiced += f.invoiced; t.collected += f.collected; t.toCollect += f.toCollect;
  }
  const r = (v: number) => Math.round(v * 100) / 100;
  return { count: t.count, sold: r(t.sold), soldVat: r(t.soldVat), soldGross: r(t.soldGross), totalCost: r(t.totalCost), margin: r(t.margin),
    marginPct: t.sold > 0 ? (t.margin / t.sold) * 100 : 0, invoiced: r(t.invoiced), collected: r(t.collected), toCollect: r(t.toCollect) };
}

export function groupFinancials(fin: Map<string, SiteFinancials> | undefined, key: 'customerId' | 'saleId' | 'quoteId'): Map<string, FinancialsTotal> {
  const groups = new Map<string, SiteFinancials[]>();
  for (const f of fin?.values() || []) {
    const k = f[key]; if (!k) continue;
    const a = groups.get(k); if (a) a.push(f); else groups.set(k, [f]);
  }
  return new Map([...groups].map(([k, v]) => [k, sumFinancials(v)]));
}
