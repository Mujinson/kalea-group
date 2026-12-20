import { haversineMeters } from './geo';
import { computeMargin } from './margin';
import { summarizeDay, type TimeEntry } from './timbrature';
import { DEFAULT_CREW_SETTINGS } from './crewCosts';

export const SITE_PROXIMITY_METERS = 3000;
export const NORMAL_DAILY_RATE = 260;
export const TRAVEL_DAILY_RATE = 350;
export const STANDARD_DAY_HOURS = 8;
export const BREAK_EVEN_EPSILON = 1;
export const DEFAULT_ORIGIN_COORDS = { lat: 45.7318, lng: 9.7276 }; // Alzano Lombardo (BG)
export const OVERNIGHT_STAY_COST = 100; // € fissi per persona a notte (albergo + cena)
export const HOME_PROXIMITY_METERS = 30000; // 30 km da casa/sede per rilevare il rientro serale

export type TravelMode = 'auto' | 'on' | 'off';
export type AttendanceDecision = 'ammessa' | 'esclusa';
export type AttendanceStatus = 'gps' | 'ammessa' | 'esclusa' | 'fuori_raggio';
export type EconomicsOutcome = 'utile' | 'perdita' | 'pari';
export type RouteSource = 'percorso_reale' | 'stima_gps' | 'nessuna';

export const OUTCOME_META: Record<EconomicsOutcome, { label: string; badgeClass: string; textClass: string }> = {
  utile: { label: 'In utile', badgeClass: 'bg-green-600 text-white hover:bg-green-600', textClass: 'text-green-600' },
  perdita: { label: 'In perdita', badgeClass: 'bg-red-600 text-white hover:bg-red-600', textClass: 'text-red-600' },
  pari: { label: 'In pari', badgeClass: 'bg-slate-500 text-white hover:bg-slate-500', textClass: 'text-slate-600' },
};

export interface SiteMaterialRow {
  site_id?: string | null;
  total_cost?: number | string | null;
  quantity?: number | string | null;
  unit_cost?: number | string | null;
}

export interface SiteExpenseRow {
  site_id?: string | null;
  amount?: number | string | null;
  notes?: string | null;
  expense_type?: string | null;
}

export interface SiteWorkerRow {
  id: string;
  user_id?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  hourly_cost?: number | string | null;
}

export interface AttendanceOverrideRow {
  site_id?: string | null;
  worker_id: string;
  work_date: string;
  decision: AttendanceDecision;
  note?: string | null;
  overnight_stay?: boolean | null;
}

export interface SiteTravelSettings {
  fuel_l_100km?: number | string | null;
  fuel_price?: number | string | null;
  toll_eur_km?: number | string | null;
  overnight_cost?: number | string | null;
}

export interface SiteRouteCache {
  kmOneWay?: number | string | null | undefined;
  tollOneWay?: number | string | null | undefined;
}

export interface SiteAttendanceDay {
  key: string;
  workerId: string | null;
  workerName: string;
  workDate: string;
  hours: number;
  regularHours: number;
  overtimeHours: number;
  minDistanceM: number | null;
  withinRadius: boolean;
  linkedToSite: boolean;
  status: AttendanceStatus;
  included: boolean;
  dailyRate: number;
  hourlyRate: number;
  cost: number;
  overrideDecision: AttendanceDecision | null;
  overrideNote: string | null;
  stayedOvernight: boolean;
  overnightOverride: boolean | null;
  overnightCost: number;
}

const r2 = (v: number) => Math.round(v * 100) / 100;
const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const hasCoord = (v: unknown): v is number => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));

function diffCalendarDays(isoA: string, isoB: string): number {
  const a = Date.parse(`${isoA.slice(0, 10)}T00:00:00Z`);
  const b = Date.parse(`${isoB.slice(0, 10)}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 999;
  return Math.round((b - a) / 86400000);
}

function detectAutoOvernight(
  entries: (TimeEntry & { worker_id?: string | null })[],
  homeCoords: { lat: number; lng: number },
  siteLat: number | null,
  siteLng: number | null
): boolean {
  // Se il cantiere è vicino a casa (< 30 km), in automatico non si dorme fuori
  if (siteLat !== null && siteLng !== null) {
    const siteDistM = haversineMeters(homeCoords.lat, homeCoords.lng, siteLat, siteLng);
    if (siteDistM < HOME_PROXIMITY_METERS) return false;
  }
  const sorted = [...entries].sort((a, b) => a.event_at.localeCompare(b.event_at));
  const arriveHome = [...sorted].reverse().find((e) => e.event_type === 'arrive_home');
  if (arriveHome) {
    if (hasCoord(arriveHome.latitude) && hasCoord(arriveHome.longitude)) {
      const dHome = haversineMeters(Number(arriveHome.latitude), Number(arriveHome.longitude), homeCoords.lat, homeCoords.lng);
      return dHome > HOME_PROXIMITY_METERS;
    }
    return false;
  }
  const lastGps = [...sorted].reverse().find((e) => hasCoord(e.latitude) && hasCoord(e.longitude));
  if (lastGps) {
    const dHome = haversineMeters(Number(lastGps.latitude), Number(lastGps.longitude), homeCoords.lat, homeCoords.lng);
    return dHome > HOME_PROXIMITY_METERS;
  }
  return siteLat !== null && siteLng !== null;
}

export function resolveIsTravel(
  mode: TravelMode | null | undefined,
  siteCoords: { lat?: number | string | null; lng?: number | string | null },
  thresholdKm = 150,
  originCoords = DEFAULT_ORIGIN_COORDS
): { isTravel: boolean; distanceFromOriginKm: number | null } {
  let distanceFromOriginKm: number | null = null;
  if (hasCoord(siteCoords.lat) && hasCoord(siteCoords.lng)) {
    const meters = haversineMeters(originCoords.lat, originCoords.lng, Number(siteCoords.lat), Number(siteCoords.lng));
    distanceFromOriginKm = Math.round((meters / 1000) * 10) / 10;
  }
  if (mode === 'on') return { isTravel: true, distanceFromOriginKm };
  if (mode === 'off') return { isTravel: false, distanceFromOriginKm };
  return {
    isTravel: distanceFromOriginKm !== null && distanceFromOriginKm >= thresholdKm,
    distanceFromOriginKm,
  };
}

export function sumSiteMaterials(materials: SiteMaterialRow[]): number {
  return r2(
    materials.reduce((sum, m) => {
      const total = m.total_cost !== null && m.total_cost !== undefined && m.total_cost !== ''
        ? num(m.total_cost)
        : num(m.quantity) * num(m.unit_cost);
      return sum + total;
    }, 0)
  );
}

export function isPlannedExpense(notes?: string | null): boolean {
  return String(notes ?? '').trim().toUpperCase().startsWith('PREVISTO');
}

export function isMaterialExpense(expenseType?: string | null): boolean {
  return String(expenseType ?? '').trim().toLowerCase() === 'materiali';
}

/**
 * Labour, fuel/tolls and overnight stays are already computed automatically
 * from clock-ins and the route, so expenses of these types are not counted
 * again (they would double the same cost).
 */
const AUTO_COVERED_TYPES = new Set(['manodopera', 'trasporto', 'alloggio', 'vitto']);
export function isAutoCoveredExpense(expenseType?: string | null): boolean {
  return AUTO_COVERED_TYPES.has(String(expenseType ?? '').trim().toLowerCase());
}

export function splitSiteExpenses(expenses: SiteExpenseRow[]) {
  let covered = 0;
  let coveredCount = 0;
  let sustained = 0;
  let planned = 0;
  let materialExpenses = 0;
  let sustainedCount = 0;
  let plannedCount = 0;
  let materialExpensesCount = 0;
  for (const e of expenses) {
    const amt = num(e.amount);
    if (isAutoCoveredExpense(e.expense_type)) {
      covered += amt;
      coveredCount += 1;
    } else if (isPlannedExpense(e.notes)) {
      planned += amt;
      plannedCount += 1;
    } else if (isMaterialExpense(e.expense_type)) {
      materialExpenses += amt;
      materialExpensesCount += 1;
    } else {
      sustained += amt;
      sustainedCount += 1;
    }
  }
  return {
    sustained: r2(sustained),
    planned: r2(planned),
    materialExpenses: r2(materialExpenses),
    sustainedCount,
    plannedCount,
    materialExpensesCount,
    covered: r2(covered),
    coveredCount,
  };
}

export function classifyOutcome(margin: number, epsilon = BREAK_EVEN_EPSILON): EconomicsOutcome {
  if (margin > epsilon) return 'utile';
  if (margin < -epsilon) return 'perdita';
  return 'pari';
}

export interface ComputeSiteEconomicsInput {
  siteId: string;
  revenue: number;
  revenueVatRate?: number | undefined;
  materialsVatRate?: number | undefined;
  materials: SiteMaterialRow[];
  expenses: SiteExpenseRow[];
  timeEntries: (TimeEntry & { worker_id?: string | null })[];
  workers: SiteWorkerRow[];
  siteCoords: { lat?: number | string | null; lng?: number | string | null };
  overrides?: AttendanceOverrideRow[] | undefined;
  isTravel: boolean;
  /** Override della tariffa giornaliera; passare null/0 per usare il fallback workers.hourly_cost × 8 */
  dailyRateOverride?: number | null | undefined;
  proximityMeters?: number | undefined;
  /** Percorso reale salvato in cache sul cantiere (da route-cost) */
  route?: SiteRouteCache | null | undefined;
  /** Impostazioni carburante/pedaggi/notte (default da crew_cost_settings) */
  travelSettings?: SiteTravelSettings | null | undefined;
  /** Impostare false per disattivare il calcolo automatico di viaggio e notti */
  includeTravelCosts?: boolean | undefined;
  originCoords?: { lat: number; lng: number } | undefined;
  /** Tariffe da site_rate_settings (default 260/350 €, 8 h). */
  rates?: SiteRates | null | undefined;
}

export interface SiteRates { normalDailyRate?: number | null; travelDailyRate?: number | null; standardDayHours?: number | null }

export function computeSiteEconomics(input: ComputeSiteEconomicsInput) {
  const proximityM = input.proximityMeters ?? SITE_PROXIMITY_METERS;
  const siteLat = hasCoord(input.siteCoords.lat) ? Number(input.siteCoords.lat) : null;
  const siteLng = hasCoord(input.siteCoords.lng) ? Number(input.siteCoords.lng) : null;
  const hasSiteCoords = siteLat !== null && siteLng !== null;
  const originCoords = input.originCoords ?? DEFAULT_ORIGIN_COORDS;
  const includeTravelCosts = input.includeTravelCosts !== false;

  const fuelL100km = num(input.travelSettings?.fuel_l_100km ?? DEFAULT_CREW_SETTINGS.fuel_l_100km);
  const fuelPrice = num(input.travelSettings?.fuel_price ?? DEFAULT_CREW_SETTINGS.fuel_price);
  const tollEurKm = num(input.travelSettings?.toll_eur_km ?? DEFAULT_CREW_SETTINGS.toll_eur_km);
  const overnightRate = num(input.travelSettings?.overnight_cost ?? OVERNIGHT_STAY_COST);

  const workerById = new Map<string, SiteWorkerRow>();
  const workerByUser = new Map<string, SiteWorkerRow>();
  for (const w of input.workers) {
    workerById.set(w.id, w);
    if (w.user_id) workerByUser.set(w.user_id, w);
  }

  const resolveWorker = (workerId?: string | null, userId?: string | null) =>
    (workerId ? workerById.get(workerId) : undefined) || (userId ? workerByUser.get(userId) : undefined);

  const overrideMap = new Map<string, AttendanceOverrideRow>();
  for (const ov of input.overrides || []) {
    const d = String(ov.work_date || '').slice(0, 10);
    if (ov.worker_id && d) overrideMap.set(`${ov.worker_id}|${d}`, ov);
  }

  const byDay = new Map<string, (TimeEntry & { worker_id?: string | null })[]>();
  for (const e of input.timeEntries) {
    const date = String(e.event_date || '').slice(0, 10);
    if (!date) continue;
    const w = resolveWorker(e.worker_id, e.user_id);
    const wKey = w ? `w:${w.id}` : e.worker_id ? `w:${e.worker_id}` : `u:${e.user_id || 'unknown'}`;
    const key = `${wKey}|${date}`;
    const arr = byDay.get(key);
    if (arr) arr.push(e);
    else byDay.set(key, [e]);
  }

  const normalRate = num(input.rates?.normalDailyRate) > 0 ? num(input.rates!.normalDailyRate) : NORMAL_DAILY_RATE;
  const travelRate = num(input.rates?.travelDailyRate) > 0 ? num(input.rates!.travelDailyRate) : TRAVEL_DAILY_RATE;
  const dayHours = num(input.rates?.standardDayHours) > 0 ? num(input.rates!.standardDayHours) : STANDARD_DAY_HOURS;
  const configuredDaily = input.dailyRateOverride !== undefined
    ? (input.dailyRateOverride && input.dailyRateOverride > 0 ? input.dailyRateOverride : null)
    : (input.isTravel ? travelRate : normalRate);

  const allWorkerDays: SiteAttendanceDay[] = [];
  const entriesByDayKey = new Map<string, (TimeEntry & { worker_id?: string | null })[]>();

  for (const [key, entries] of byDay) {
    const sample = entries[0];
    if (!sample) continue;
    entriesByDayKey.set(key, entries);
    const workDate = String(sample.event_date || '').slice(0, 10);
    const w = resolveWorker(sample.worker_id, sample.user_id);
    const workerId = w?.id ?? sample.worker_id ?? null;
    const workerName = w ? `${w.first_name || ''} ${w.last_name || ''}`.trim() || 'Operaio' : 'Operaio';

    let minDistanceM: number | null = null;
    if (hasSiteCoords) {
      for (const e of entries) {
        if (hasCoord(e.latitude) && hasCoord(e.longitude)) {
          const dist = haversineMeters(Number(e.latitude), Number(e.longitude), siteLat, siteLng);
          if (minDistanceM === null || dist < minDistanceM) minDistanceM = dist;
        }
      }
    }

    const withinRadius = minDistanceM !== null && minDistanceM <= proximityM;
    const linkedToSite = entries.some((e) => e.site_id === input.siteId);
    const ov = workerId ? overrideMap.get(`${workerId}|${workDate}`) : undefined;

    let status: AttendanceStatus;
    let included: boolean;
    if (ov?.decision === 'ammessa') {
      status = 'ammessa';
      included = true;
    } else if (ov?.decision === 'esclusa') {
      status = 'esclusa';
      included = false;
    } else if (withinRadius) {
      status = 'gps';
      included = true;
    } else {
      status = 'fuori_raggio';
      included = false;
    }

    const summary = summarizeDay(entries);
    const hours = r2(summary.siteMinutes / 60);
    const regularHours = r2(Math.min(hours, dayHours));
    const overtimeHours = r2(Math.max(0, hours - dayHours));

    const fallbackHourly = num(w?.hourly_cost);
    const dailyRate = configuredDaily !== null ? configuredDaily : r2(fallbackHourly * dayHours);
    const hourlyRate = dailyRate > 0 ? dailyRate / dayHours : 0;
    const cost = hours > 0 ? r2(hours * hourlyRate) : 0;

    allWorkerDays.push({
      key,
      workerId,
      workerName,
      workDate,
      hours,
      regularHours,
      overtimeHours,
      minDistanceM,
      withinRadius,
      linkedToSite,
      status,
      included,
      dailyRate: r2(dailyRate),
      hourlyRate: r2(hourlyRate),
      cost,
      overrideDecision: ov?.decision ?? null,
      overrideNote: ov?.note ?? null,
      stayedOvernight: false,
      overnightOverride: ov?.overnight_stay ?? null,
      overnightCost: 0,
    });
  }

  allWorkerDays.sort((a, b) => b.workDate.localeCompare(a.workDate) || a.workerName.localeCompare(b.workerName));

  const relevantDays = allWorkerDays.filter((d) => d.withinRadius || d.linkedToSite || d.overrideDecision !== null);
  const includedList = relevantDays.filter((d) => d.included);

  // Calcolo notti fuori (+100 €/notte per persona) e viaggi A/R
  let overnightNightsCount = 0;
  let overnightCost = 0;
  let tripsCount = 0;
  let fuelCost = 0;
  let tollsCost = 0;
  let travelCost = 0;
  let routeKmOneWay: number | null = null;
  let routeTollOneWay: number | null = null;
  let routeSource: RouteSource = 'nessuna';

  if (includeTravelCosts && includedList.length > 0) {
    // 1) Notti fuori per singolo operaio (giornate incluse ordinate cronologicamente)
    const byWorker = new Map<string, SiteAttendanceDay[]>();
    for (const d of includedList) {
      const wId = d.workerId || d.workerName;
      const arr = byWorker.get(wId);
      if (arr) arr.push(d);
      else byWorker.set(wId, [d]);
    }

    let firstStartHomeCoords: { lat: number; lng: number } | null = null;

    for (const workerDays of byWorker.values()) {
      workerDays.sort((a, b) => a.workDate.localeCompare(b.workDate));
      let workerHome = originCoords;
      for (const d of workerDays) {
        const dayEntries = entriesByDayKey.get(d.key) || [];
        const startHome = dayEntries.find((e) => e.event_type === 'start_home' && hasCoord(e.latitude) && hasCoord(e.longitude));
        if (startHome) {
          workerHome = { lat: Number(startHome.latitude), lng: Number(startHome.longitude) };
          if (!firstStartHomeCoords) firstStartHomeCoords = workerHome;
          break;
        }
      }

      for (let i = 0; i < workerDays.length; i++) {
        const curr = workerDays[i]!;
        const next = workerDays[i + 1];
        const hasConsecutiveNext = next != null && diffCalendarDays(curr.workDate, next.workDate) === 1;

        let stayed = false;
        if (curr.overnightOverride === true) {
          stayed = true;
        } else if (curr.overnightOverride === false) {
          stayed = false;
        } else if (hasConsecutiveNext) {
          const dayEntries = entriesByDayKey.get(curr.key) || [];
          stayed = detectAutoOvernight(dayEntries, workerHome, siteLat, siteLng);
        }

        curr.stayedOvernight = stayed;
        curr.overnightCost = stayed ? r2(overnightRate) : 0;
        if (stayed) overnightNightsCount += 1;
      }
    }

    overnightCost = r2(overnightNightsCount * overnightRate);

    // 2) Viaggi A/R sul cantiere (1 viaggio per trasferta continua, oppure 1 al giorno se rientra a casa)
    const dateSet = new Map<string, boolean>(); // date -> qualcuno ha dormito fuori quella sera
    for (const d of includedList) {
      dateSet.set(d.workDate, Boolean(dateSet.get(d.workDate)) || d.stayedOvernight);
    }
    const sortedDates = [...dateSet.keys()].sort();
    for (let i = 0; i < sortedDates.length; i++) {
      if (i === 0) {
        tripsCount += 1;
      } else {
        const prevDate = sortedDates[i - 1]!;
        const currDate = sortedDates[i]!;
        const continuedStay = diffCalendarDays(prevDate, currDate) === 1 && Boolean(dateSet.get(prevDate));
        if (!continuedStay) tripsCount += 1;
      }
    }

    // 3) Distanza e pedaggio A/R (percorso reale in cache, altrimenti fallback GPS + 0,10 €/km)
    const cachedKm = hasCoord(input.route?.kmOneWay) && Number(input.route?.kmOneWay) > 0
      ? Number(input.route?.kmOneWay)
      : null;
    const cachedToll = hasCoord(input.route?.tollOneWay) && Number(input.route?.tollOneWay) >= 0
      ? Number(input.route?.tollOneWay)
      : null;

    if (cachedKm !== null) {
      routeKmOneWay = r2(cachedKm);
      routeTollOneWay = cachedToll !== null ? r2(cachedToll) : r2(cachedKm * tollEurKm);
      routeSource = 'percorso_reale';
    } else if (hasSiteCoords) {
      const refOrigin = firstStartHomeCoords ?? originCoords;
      const distKm = haversineMeters(refOrigin.lat, refOrigin.lng, siteLat, siteLng) / 1000;
      routeKmOneWay = Math.round(distKm * 10) / 10;
      routeTollOneWay = r2(routeKmOneWay * tollEurKm);
      routeSource = 'stima_gps';
    }

    if (routeKmOneWay !== null && routeKmOneWay > 0 && tripsCount > 0) {
      const kmAR = routeKmOneWay * 2;
      fuelCost = r2(kmAR * (fuelL100km / 100) * fuelPrice * tripsCount);
      tollsCost = r2((routeTollOneWay ?? 0) * 2 * tripsCount);
      travelCost = r2(fuelCost + tollsCost);
    }
  }

  // The 260/350 €/day rates are all-inclusive (fuel, tolls, food, hotel):
  // travel and overnight stays are never added on top.
  fuelCost = 0; tollsCost = 0; travelCost = 0; overnightCost = 0;
  for (const d of includedList) d.overnightCost = 0;

  const laborCost = r2(includedList.reduce((s, d) => s + d.cost, 0));
  const regularHours = r2(includedList.reduce((s, d) => s + d.regularHours, 0));
  const overtimeHours = r2(includedList.reduce((s, d) => s + d.overtimeHours, 0));
  const totalHours = r2(regularHours + overtimeHours);

  const expenses = splitSiteExpenses(input.expenses);
  const materialsCost = r2(sumSiteMaterials(input.materials) + expenses.materialExpenses);
  const travelAndOvernight = r2(travelCost + overnightCost);

  const current = computeMargin(input.revenue, {
    materials: materialsCost,
    labor: laborCost,
    expenses: expenses.sustained,
    other: travelAndOvernight,
  });
  const withPlanned = computeMargin(input.revenue, {
    materials: materialsCost,
    labor: laborCost,
    expenses: r2(expenses.sustained + expenses.planned),
    other: travelAndOvernight,
  });

  const revenueVatRate = num(input.revenueVatRate);
  const materialsVatRate = num(input.materialsVatRate);
  const netRevenue = r2(input.revenue / (1 + revenueVatRate / 100));
  const netMaterialsCost = r2(materialsCost / (1 + materialsVatRate / 100));
  const materialsVatAmount = r2(materialsCost - netMaterialsCost);
  const netTotalCost = r2(current.totalCost - materialsVatAmount);
  const netProfit = r2(netRevenue - netTotalCost);

  return {
    netRevenue,
    netMaterialsCost,
    materialsVatAmount,
    netTotalCost,
    netProfit,
    netProfitPct: netRevenue > 0 ? netProfit / netRevenue * 100 : 0,
    netOutcome: classifyOutcome(netProfit),
    revenue: current.revenue,
    materialsCost,
    laborCost,
    laborDaysCount: includedList.length,
    regularHours,
    overtimeHours,
    totalHours,
    tripsCount,
    routeKmOneWay,
    routeTollOneWay,
    routeSource,
    fuelCost,
    tollsCost,
    travelCost,
    overnightNightsCount,
    overnightCost,
    sustainedExpenses: expenses.sustained,
    sustainedExpensesCount: expenses.sustainedCount,
    plannedExpenses: expenses.planned,
    plannedExpensesCount: expenses.plannedCount,
    coveredExpenses: expenses.covered,
    coveredExpensesCount: expenses.coveredCount,
    totalCost: current.totalCost,
    margin: current.margin,
    marginPct: current.marginPct,
    outcome: classifyOutcome(current.margin),
    totalCostWithPlanned: withPlanned.totalCost,
    marginWithPlanned: withPlanned.margin,
    marginWithPlannedPct: withPlanned.marginPct,
    outcomeWithPlanned: classifyOutcome(withPlanned.margin),
    days: relevantDays,
    allWorkerDays,
  };
}

export type SiteEconomicsResult = ReturnType<typeof computeSiteEconomics>;

export interface SiteRecordForEconomics {
  id: string;
  sale_id?: string | null;
  quote_id?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  travel_mode?: TravelMode | string | null;
  contract_amount?: number | string | null;
  budget_amount?: number | string | null;
  materials_vat_rate?: number | string | null;
  route_km_one_way?: number | string | null;
  route_toll_one_way?: number | string | null;
}

/**
 * Totale cantiere (netto + IVA): non dipende da fatture o incassi.
 * Ordine: contract_amount -> quote.total_amount -> sale.total_amount -> budget_amount.
 */
export function resolveSiteTotalAmount(
  site: { contract_amount?: number | string | null | undefined; budget_amount?: number | string | null | undefined },
  quote?: { total_amount?: number | string | null } | null,
  sale?: { total_amount?: number | string | null; sale_price?: number | string | null } | null
): number {
  const contract = num(site.contract_amount);
  if (contract > 0) return r2(contract);
  const quoteTotal = num(quote?.total_amount);
  if (quoteTotal > 0) return r2(quoteTotal);
  const saleTotal = num(sale?.total_amount ?? sale?.sale_price);
  if (saleTotal > 0) return r2(saleTotal);
  const budget = num(site.budget_amount);
  if (budget > 0) return r2(budget);
  return 0;
}

export interface ComputeAllSitesEconomicsInput {
  sites: SiteRecordForEconomics[];
  quotes?: { id: string; total_amount?: number | string | null; vat_rate?: number | string | null }[];
  sales?: { id: string; total_amount?: number | string | null; sale_price?: number | string | null }[];
  materials: SiteMaterialRow[];
  expenses: SiteExpenseRow[];
  timeEntries: (TimeEntry & { worker_id?: string | null })[];
  workers: SiteWorkerRow[];
  overrides?: AttendanceOverrideRow[];
  trasfertaKm?: number;
  travelSettings?: SiteTravelSettings | null;
  rates?: SiteRates | null;
}

export function computeAllSitesEconomics(
  input: ComputeAllSitesEconomicsInput
): Map<string, SiteEconomicsResult & { isTravel: boolean; distanceFromOriginKm: number | null; contractAmount: number }> {
  const thresholdKm = input.trasfertaKm && input.trasfertaKm > 0 ? input.trasfertaKm : 150;
  const quoteById = new Map((input.quotes || []).map((q) => [q.id, q]));
  const saleById = new Map((input.sales || []).map((s) => [s.id, s]));

  const matBySite = new Map<string, SiteMaterialRow[]>();
  for (const m of input.materials) {
    if (!m.site_id) continue;
    const arr = matBySite.get(m.site_id);
    if (arr) arr.push(m);
    else matBySite.set(m.site_id, [m]);
  }

  const expBySite = new Map<string, SiteExpenseRow[]>();
  for (const e of input.expenses) {
    if (!e.site_id) continue;
    const arr = expBySite.get(e.site_id);
    if (arr) arr.push(e);
    else expBySite.set(e.site_id, [e]);
  }

  const ovBySite = new Map<string, AttendanceOverrideRow[]>();
  for (const ov of input.overrides || []) {
    if (!ov.site_id) continue;
    const arr = ovBySite.get(ov.site_id);
    if (arr) arr.push(ov);
    else ovBySite.set(ov.site_id, [ov]);
  }

  const result = new Map<string, SiteEconomicsResult & { isTravel: boolean; distanceFromOriginKm: number | null; contractAmount: number }>();

  for (const site of input.sites) {
    const linkedQuote = site.quote_id ? quoteById.get(site.quote_id) : null;
    const linkedSale = site.sale_id ? saleById.get(site.sale_id) : null;
    const revenue = resolveSiteTotalAmount(site, linkedQuote, linkedSale);
    const siteCoords = { lat: site.latitude ?? null, lng: site.longitude ?? null };
    const mode = (site.travel_mode === 'on' || site.travel_mode === 'off' ? site.travel_mode : 'auto') as TravelMode;
    const { isTravel, distanceFromOriginKm } = resolveIsTravel(mode, siteCoords, thresholdKm);
    const contractAmount = revenue;

    const eco = computeSiteEconomics({
      siteId: site.id,
      revenue,
      revenueVatRate: linkedQuote?.vat_rate == null ? 22 : (num(linkedQuote.vat_rate) > 0 && num(linkedQuote.vat_rate) <= 1 ? num(linkedQuote.vat_rate) * 100 : num(linkedQuote.vat_rate)),
      materialsVatRate: num(site.materials_vat_rate),
      materials: matBySite.get(site.id) || [],
      expenses: expBySite.get(site.id) || [],
      timeEntries: input.timeEntries,
      workers: input.workers,
      siteCoords,
      overrides: ovBySite.get(site.id) || [],
      isTravel,
      route: {
        kmOneWay: site.route_km_one_way,
        tollOneWay: site.route_toll_one_way,
      },
      travelSettings: input.travelSettings,
      rates: input.rates,
    });
    result.set(site.id, { ...eco, isTravel, distanceFromOriginKm, contractAmount });
  }

  return result;
}