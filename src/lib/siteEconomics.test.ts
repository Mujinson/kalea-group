/// <reference types="node" />
import { describe, it as test } from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyOutcome,
  computeAllSitesEconomics,
  computeSiteEconomics,
  isMaterialExpense,
  isPlannedExpense,
  resolveIsTravel,
  splitSiteExpenses,
  sumSiteMaterials,
} from './siteEconomics';
import type { TimeEntry } from './timbrature';

const SITE_ID = 'site-aosta';
const SITE_COORDS = { lat: 45.7364947, lng: 7.3177482 }; // Aosta
const WORKER = { id: 'w-luca', user_id: 'u-luca', first_name: 'Luca', last_name: 'Merelli', hourly_cost: 30 };

function makeDayEntries(
  date: string,
  lat: number | null,
  lng: number | null,
  hoursOnSite: number,
  siteId: string | null = null
): (TimeEntry & { worker_id?: string | null })[] {
  const startMs = new Date(`${date}T08:00:00Z`).getTime();
  const endMs = startMs + hoursOnSite * 3600 * 1000;
  const base = {
    user_id: WORKER.user_id,
    worker_id: WORKER.id,
    event_date: date,
    latitude: lat,
    longitude: lng,
    accuracy_m: 10,
    site_id: siteId,
    distance_from_site_m: null,
    is_at_site: null,
    notes: null,
  };
  return [
    { ...base, id: `${date}-a`, event_type: 'arrive_site', event_at: new Date(startMs).toISOString() },
    { ...base, id: `${date}-l`, event_type: 'leave_site', event_at: new Date(endMs).toISOString() },
  ];
}

describe('siteEconomics', () => {
  test('Aosta: 7610 € materiali includono IVA 22%, utile netto coerente con 14138.95 € cliente', () => {
    const res = computeSiteEconomics({ siteId: SITE_ID, revenue: 14138.95, revenueVatRate: 22, materialsVatRate: 22, materials: [{ total_cost: 7610 }], expenses: [], timeEntries: [], workers: [], siteCoords: SITE_COORDS, isTravel: true });
    assert.equal(res.netMaterialsCost, 6237.70);
    assert.equal(res.materialsVatAmount, 1372.30);
    assert.equal(res.netRevenue, 11589.30);
    assert.equal(res.netProfit, 5351.60);
    assert.equal(res.margin, 6528.95);
  });
  test('senza IVA materiali dichiarata non scorpora importi degli altri cantieri', () => {
    const res = computeSiteEconomics({ siteId: SITE_ID, revenue: 10000, materials: [{ total_cost: 7610 }], expenses: [], timeEntries: [], workers: [], siteCoords: SITE_COORDS, isTravel: false });
    assert.equal(res.netMaterialsCost, 7610);
  });
  test('prossimità 3 km: dentro 3 km conta, fuori 3 km non conta', () => {
    // ~1.5 km da Aosta vs ~10 km da Aosta
    const near = makeDayEntries('2026-11-26', 45.7379, 7.3374, 8);
    const far = makeDayEntries('2026-11-25', 45.826, 7.3177, 8);
    const res = computeSiteEconomics({
      siteId: SITE_ID,
      revenue: 1000,
      materials: [],
      expenses: [],
      timeEntries: [...near, ...far],
      workers: [WORKER],
      siteCoords: SITE_COORDS,
      isTravel: false,
    });
    assert.equal(res.laborDaysCount, 1);
    assert.equal(res.laborCost, 260);
    assert.equal(res.days.length, 1);
    assert.equal(res.days[0]?.workDate, '2026-11-26');
    assert.equal(res.allWorkerDays.length, 2);
  });

  test('giornata normale 8h = 260 € e 10h (2h straordinario) = 325 €', () => {
    const d8 = makeDayEntries('2026-11-20', SITE_COORDS.lat, SITE_COORDS.lng, 8);
    const d10 = makeDayEntries('2026-11-21', SITE_COORDS.lat, SITE_COORDS.lng, 10);
    const res = computeSiteEconomics({
      siteId: SITE_ID,
      revenue: 1000,
      materials: [],
      expenses: [],
      timeEntries: [...d8, ...d10],
      workers: [WORKER],
      siteCoords: SITE_COORDS,
      isTravel: false,
    });
    assert.equal(res.laborDaysCount, 2);
    assert.equal(res.regularHours, 16);
    assert.equal(res.overtimeHours, 2);
    assert.equal(res.laborCost, 585); // 260 + 325
  });

  test('giornata in trasferta: 8h = 350 €, 10h = 437.50 €', () => {
    const d8 = makeDayEntries('2026-11-20', SITE_COORDS.lat, SITE_COORDS.lng, 8);
    const d10 = makeDayEntries('2026-11-21', SITE_COORDS.lat, SITE_COORDS.lng, 10);
    const res = computeSiteEconomics({
      siteId: SITE_ID,
      revenue: 2000,
      materials: [],
      expenses: [],
      timeEntries: [...d8, ...d10],
      workers: [WORKER],
      siteCoords: SITE_COORDS,
      isTravel: true,
    });
    assert.equal(res.laborCost, 787.5); // 350 + 437.50
  });

  test('fallback su workers.hourly_cost quando manca la tariffa giornaliera', () => {
    const d8 = makeDayEntries('2026-11-20', SITE_COORDS.lat, SITE_COORDS.lng, 8);
    const res = computeSiteEconomics({
      siteId: SITE_ID,
      revenue: 1000,
      materials: [],
      expenses: [],
      timeEntries: d8,
      workers: [WORKER], // hourly_cost = 30 -> 240 €/giorno
      siteCoords: SITE_COORDS,
      isTravel: false,
      dailyRateOverride: null,
    });
    assert.equal(res.laborCost, 240);
  });

  test('spunta manuale vince sul GPS: esclude giorno vicino e ammette giorno lontano/senza GPS', () => {
    const nearNotAdmitted = makeDayEntries('2026-11-26', 45.7379, 7.3374, 8, SITE_ID);
    const noGpsDay = makeDayEntries('2026-11-24', null, null, 8, null);
    const res = computeSiteEconomics({
      siteId: SITE_ID,
      revenue: 1000,
      materials: [],
      expenses: [],
      timeEntries: [...nearNotAdmitted, ...noGpsDay],
      workers: [WORKER],
      siteCoords: SITE_COORDS,
      isTravel: true,
      overrides: [
        { worker_id: WORKER.id, work_date: '2026-11-26', decision: 'esclusa', note: 'Non ammesso in cantiere' },
        { worker_id: WORKER.id, work_date: '2026-11-24', decision: 'ammessa' },
      ],
    });
    assert.equal(res.laborDaysCount, 1);
    assert.equal(res.laborCost, 350);
    assert.equal(res.days.find((d) => d.workDate === '2026-11-26')?.status, 'esclusa');
    assert.equal(res.days.find((d) => d.workDate === '2026-11-24')?.status, 'ammessa');
  });

  test('separazione spese PREVISTO (case-insensitive, trim) e materiali con fallback', () => {
    assert.equal(isPlannedExpense('PREVISTO, non ancora sostenuto'), true);
    assert.equal(isPlannedExpense('  previsto albergo'), true);
    assert.equal(isPlannedExpense('Importo indicato da Gabriel'), false);
    assert.equal(isPlannedExpense(null), false);

    const exp = splitSiteExpenses([
      { amount: 350, notes: 'Fermo cantiere' },
      { amount: 15, notes: 'Pranzo' },
      { amount: 490, notes: 'PREVISTO, non ancora sostenuto' },
      { amount: 105, notes: ' previsto pranzi' },
    ]);
    assert.equal(exp.sustained, 365);
    assert.equal(exp.planned, 595);

    assert.equal(sumSiteMaterials([
      { total_cost: 7406.2, quantity: 1, unit_cost: 0 },
      { total_cost: null, quantity: 10, unit_cost: 20 },
    ]), 7606.2);
  });

  test('esiti utile, perdita, pari (entro ±1 €) e margine con previste', () => {
    assert.equal(classifyOutcome(150), 'utile');
    assert.equal(classifyOutcome(-150), 'perdita');
    assert.equal(classifyOutcome(0.5), 'pari');
    assert.equal(classifyOutcome(-0.9), 'pari');

    const res = computeSiteEconomics({
      siteId: SITE_ID,
      revenue: 10000,
      materials: [{ total_cost: 7406.2 }],
      expenses: [
        { amount: 1148.8, notes: 'Sostenute' },
        { amount: 2000, notes: 'PREVISTO settimana prossima' },
      ],
      timeEntries: [],
      workers: [],
      siteCoords: SITE_COORDS,
      isTravel: true,
    });
    assert.equal(res.margin, 1445);
    assert.equal(res.outcome, 'utile');
    assert.equal(res.marginWithPlanned, -555);
    assert.equal(res.outcomeWithPlanned, 'perdita');
  });

  test('resolveIsTravel: auto >= 150 km da Alzano Lombardo', () => {
    const aosta = resolveIsTravel('auto', SITE_COORDS, 150);
    assert.equal(aosta.isTravel, true);
    assert.ok((aosta.distanceFromOriginKm ?? 0) > 150);

    const villongo = resolveIsTravel('auto', { lat: 45.6704, lng: 9.9382 }, 150);
    assert.equal(villongo.isTravel, false);

    assert.equal(resolveIsTravel('on', { lat: 45.6704, lng: 9.9382 }, 150).isTravel, true);
    assert.equal(resolveIsTravel('off', SITE_COORDS, 150).isTravel, false);
  });

  test('spese con expense_type = materiali sommate ai materiali e non alle spese sostenute', () => {
    assert.equal(isMaterialExpense('materiali'), true);
    assert.equal(isMaterialExpense('Materiali '), true);
    assert.equal(isMaterialExpense('vitto'), false);

    const res = computeSiteEconomics({
      siteId: SITE_ID,
      revenue: 10000,
      materials: [{ total_cost: 7406.2 }],
      expenses: [
        { amount: 203.8, expense_type: 'materiali', notes: 'Differenza fornitore' },
        { amount: 100, expense_type: 'altro', notes: 'Pranzi' },
        { amount: 300, expense_type: 'materiali', notes: 'PREVISTO materiale extra' },
      ],
      timeEntries: [],
      workers: [],
      siteCoords: SITE_COORDS,
      isTravel: false,
    });
    assert.equal(res.materialsCost, 7610);
    assert.equal(res.sustainedExpenses, 100);
    assert.equal(res.plannedExpenses, 300);
    assert.equal(res.totalCost, 7710);
    assert.equal(res.margin, 2290);
    assert.equal(res.marginWithPlanned, 1990);
  });

  test('caso 1: cantiere senza spese (solo ricavo, materiali e manodopera)', () => {
    const d8 = makeDayEntries('2026-11-18', SITE_COORDS.lat, SITE_COORDS.lng, 8);
    const res = computeSiteEconomics({
      siteId: 'site-no-exp',
      revenue: 5000,
      materials: [{ total_cost: 1500 }],
      expenses: [],
      timeEntries: d8,
      workers: [WORKER],
      siteCoords: SITE_COORDS,
      isTravel: false,
      includeTravelCosts: false,
    });
    assert.equal(res.sustainedExpenses, 0);
    assert.equal(res.plannedExpenses, 0);
    assert.equal(res.laborCost, 260);
    assert.equal(res.totalCost, 1760);
    assert.equal(res.margin, 3240);
    assert.equal(res.marginWithPlanned, 3240);
    assert.equal(res.outcome, 'utile');
    assert.equal(res.outcomeWithPlanned, 'utile');
  });

  test('caso 2: cantiere con spese previste (attuale in utile, previsto più basso)', () => {
    const res = computeSiteEconomics({
      siteId: 'site-planned',
      revenue: 12000,
      materials: [{ total_cost: 7406.2 }],
      expenses: [
        { amount: 203.8, expense_type: 'materiali', notes: 'Integrazione' },
        { amount: 890, expense_type: 'altro', notes: 'Trasferta sostenuta' },
        { amount: 1500, expense_type: 'altro', notes: 'PREVISTO albergo settimana prossima' },
      ],
      timeEntries: [],
      workers: [],
      siteCoords: SITE_COORDS,
      isTravel: true,
    });
    assert.equal(res.materialsCost, 7610);
    assert.equal(res.sustainedExpenses, 890);
    assert.equal(res.plannedExpenses, 1500);
    assert.equal(res.margin, 3500);
    assert.equal(res.outcome, 'utile');
    assert.equal(res.marginWithPlanned, 2000);
    assert.equal(res.outcomeWithPlanned, 'utile');
  });

  test('caso 3: cantiere in perdita (costi sostenuti superiori al ricavo)', () => {
    const d8a = makeDayEntries('2026-11-26', SITE_COORDS.lat, SITE_COORDS.lng, 8);
    const d8b = makeDayEntries('2026-11-27', SITE_COORDS.lat, SITE_COORDS.lng, 8);
    const res = computeSiteEconomics({
      siteId: 'site-loss',
      revenue: 3000,
      materials: [{ total_cost: 2800 }],
      expenses: [
        { amount: 400, expense_type: 'altro', notes: 'Vitto squadra' },
        { amount: 500, expense_type: 'altro', notes: 'PREVISTO completamento' },
      ],
      timeEntries: [...d8a, ...d8b],
      workers: [WORKER],
      siteCoords: SITE_COORDS,
      isTravel: true,
      includeTravelCosts: false,
    });
    assert.equal(res.laborCost, 700);
    assert.equal(res.totalCost, 3900);
    assert.equal(res.margin, -900);
    assert.equal(res.outcome, 'perdita');
    assert.equal(res.marginWithPlanned, -1400);
    assert.equal(res.outcomeWithPlanned, 'perdita');
  });

  test('piano caso 1: giornata in giornata (1 viaggio A/R: benzina + Telepass, 0 notti)', () => {
    // Percorso reale: 100 km sola andata, 12 € pedaggio sola andata; 10 L/100km × 1.75 €/L
    // A/R = 200 km -> benzina 35 €, Telepass 24 €, viaggio = 59 €, notti = 0 €
    const d1 = makeDayEntries('2026-11-18', SITE_COORDS.lat, SITE_COORDS.lng, 8);
    const res = computeSiteEconomics({
      siteId: 'site-daytrip',
      revenue: 1000,
      materials: [],
      expenses: [],
      timeEntries: d1,
      workers: [WORKER],
      siteCoords: SITE_COORDS,
      isTravel: false,
      route: { kmOneWay: 100, tollOneWay: 12 },
      travelSettings: { fuel_l_100km: 10, fuel_price: 1.75, toll_eur_km: 0.10 },
    });
    assert.equal(res.tripsCount, 1);
    assert.equal(res.overnightNightsCount, 0);
    assert.equal(res.overnightCost, 0);
    assert.equal(res.fuelCost, 0);
    assert.equal(res.tollsCost, 0);
    assert.equal(res.travelCost, 0);
    assert.equal(res.routeSource, 'percorso_reale');
    assert.equal(res.totalCost, 260); // tariffa tutto compreso
    assert.equal(res.margin, 740);
  });

  test('piano caso 2: trasferta di 3 giorni con 2 notti (1 solo viaggio A/R + 200 € albergo/cena)', () => {
    // 3 giorni consecutivi ad Aosta (200 km sola andata, 25 € pedaggio sola andata), nessun rientro a casa
    // Manodopera: 3 × 350 = 1050 €
    // Viaggio: 1 solo A/R (400 km -> 70 € benzina + 50 € Telepass = 120 €)
    // Notti: 2 × 100 € = 200 €
    const d1 = makeDayEntries('2026-11-26', SITE_COORDS.lat, SITE_COORDS.lng, 8);
    const d2 = makeDayEntries('2026-11-27', SITE_COORDS.lat, SITE_COORDS.lng, 8);
    const d3 = makeDayEntries('2026-11-28', SITE_COORDS.lat, SITE_COORDS.lng, 8);
    const res = computeSiteEconomics({
      siteId: 'site-3days',
      revenue: 2500,
      materials: [],
      expenses: [],
      timeEntries: [...d1, ...d2, ...d3],
      workers: [WORKER],
      siteCoords: SITE_COORDS,
      isTravel: true,
      route: { kmOneWay: 200, tollOneWay: 25 },
      travelSettings: { fuel_l_100km: 10, fuel_price: 1.75, toll_eur_km: 0.10 },
    });
    assert.equal(res.laborDaysCount, 3);
    assert.equal(res.laborCost, 1050);
    assert.equal(res.tripsCount, 1);
    assert.equal(res.overnightNightsCount, 2);
    assert.equal(res.days.find(d => d.workDate === "2026-11-26")?.stayedOvernight, true);
    assert.equal(res.days.find(d => d.workDate === "2026-11-26")?.overnightCost, 0);
    assert.equal(res.overnightCost, 0);
    assert.equal(res.fuelCost, 0);
    assert.equal(res.tollsCost, 0);
    assert.equal(res.travelCost, 0);
    assert.equal(res.totalCost, 1050); // tariffa tutto compreso
    assert.equal(res.margin, 1450);
    assert.equal(res.outcome, 'utile');
  });

  test('piano caso 3: timbratura vicino ma non ammessa (esclusa: 0 manodopera, 0 viaggio, 0 notti)', () => {
    const nearNotAdmitted = makeDayEntries('2026-11-26', 45.7379, 7.3374, 8, SITE_ID);
    const res = computeSiteEconomics({
      siteId: SITE_ID,
      revenue: 1000,
      materials: [],
      expenses: [],
      timeEntries: nearNotAdmitted,
      workers: [WORKER],
      siteCoords: SITE_COORDS,
      isTravel: true,
      route: { kmOneWay: 200, tollOneWay: 25 },
      overrides: [{ worker_id: WORKER.id, work_date: '2026-11-26', decision: 'esclusa', note: 'Non ammesso' }],
    });
    assert.equal(res.laborDaysCount, 0);
    assert.equal(res.laborCost, 0);
    assert.equal(res.tripsCount, 0);
    assert.equal(res.travelCost, 0);
    assert.equal(res.overnightNightsCount, 0);
    assert.equal(res.overnightCost, 0);
    assert.equal(res.totalCost, 0);
    assert.equal(res.margin, 1000);
  });

  test('spunta manuale dormito fuori sì/no sovrascrive il rilevamento automatico', () => {
    const d1 = makeDayEntries('2026-11-26', SITE_COORDS.lat, SITE_COORDS.lng, 8);
    const d2 = makeDayEntries('2026-11-27', SITE_COORDS.lat, SITE_COORDS.lng, 8);
    // In automatico d1->d2 ad Aosta conterebbe 1 notte e 1 viaggio; forziamo overnight_stay=false -> 0 notti e 2 viaggi
    const res = computeSiteEconomics({
      siteId: SITE_ID,
      revenue: 2000,
      materials: [],
      expenses: [],
      timeEntries: [...d1, ...d2],
      workers: [WORKER],
      siteCoords: SITE_COORDS,
      isTravel: true,
      route: { kmOneWay: 100, tollOneWay: 10 },
      overrides: [{ worker_id: WORKER.id, work_date: '2026-11-26', decision: 'ammessa', overnight_stay: false }],
    });
    assert.equal(res.overnightNightsCount, 0);
    assert.equal(res.overnightCost, 0);
    assert.equal(res.tripsCount, 2);
    assert.equal(res.fuelCost, 0);
    assert.equal(res.tollsCost, 0);
  });

  test('computeAllSitesEconomics calcola in batch con le stesse regole', () => {
    const map = computeAllSitesEconomics({
      sites: [
        { id: 's1', quote_id: 'q1', latitude: SITE_COORDS.lat, longitude: SITE_COORDS.lng, travel_mode: 'off' },
        { id: 's2', contract_amount: 1000, latitude: SITE_COORDS.lat, longitude: SITE_COORDS.lng, travel_mode: 'on' },
      ],
      quotes: [
        { id: 'q1', total_amount: 4000 },
      ],
      sales: [],
      materials: [
        { site_id: 's1', total_cost: 1000 },
        { site_id: 's2', total_cost: 1200 },
      ],
      expenses: [
        { site_id: 's2', amount: 200, expense_type: 'materiali', notes: 'Colla' },
        { site_id: 's2', amount: 300, expense_type: 'altro', notes: 'PREVISTO hotel' },
      ],
      timeEntries: [],
      workers: [WORKER],
    });
    assert.equal(map.get('s1')?.margin, 3000);
    assert.equal(map.get('s1')?.outcome, 'utile');
    assert.equal(map.get('s2')?.materialsCost, 1400);
    assert.equal(map.get('s2')?.margin, -400);
    assert.equal(map.get('s2')?.marginWithPlanned, -700);
    assert.equal(map.get('s2')?.outcome, 'perdita');
  });
});
import { splitSiteExpenses as _split } from './siteEconomics';
describe('spese già coperte dal calcolo automatico', () => {
  test('manodopera, trasporto e alloggio non vengono contati due volte', () => {
    const r = _split([
      { amount: 70, expense_type: 'alloggio', notes: null },
      { amount: 350, expense_type: 'manodopera', notes: null },
      { amount: 50, expense_type: 'trasporto', notes: 'PREVISTO' },
      { amount: 15, expense_type: 'vitto', notes: null },
      { amount: 40, expense_type: 'altro', notes: null },
    ] as any);
    assert.equal(r.sustained, 40);
    assert.equal(r.planned, 0);
    assert.equal(r.covered, 485);
  });
});
