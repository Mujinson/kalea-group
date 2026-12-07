import * as XLSX from 'xlsx';
import { STAGE_ORDER, EVENT_LABELS, type TimeEntry, type TimbratureEventType } from './timbrature';

/** Minuti dal mezzanotte (ora italiana) di un timestamp ISO. */
export function minutesOfDayRome(iso: string): number {
  const parts = new Intl.DateTimeFormat('it-IT', {
    timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(iso));
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return h * 60 + m;
}

/** Arrotonda alla mezz'ora più vicina (a metà, per eccesso): 9:02/9:07/9:14 → 9:00, 9:15 → 9:30. */
export function roundToHalfHour(minutes: number): number {
  return Math.round(minutes / 30) * 30;
}

/** "09:02" / "9.02" / "9,02" → minuti dal mezzanotte; null se non valido. */
export function parseHHMM(text: unknown): number | null {
  const m = String(text ?? '').trim().match(/^(\d{1,2})[:.,](\d{2})(?::\d{2})?$/);
  if (!m) return null;
  const h = Number(m[1]); const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/** "8,50" / "8.5" / "8:30" → ore decimali; null se non valido. */
export function parseHours(text: unknown): number | null {
  if (typeof text === 'number') return Number.isFinite(text) ? text : null;
  const s = String(text ?? '').trim();
  if (!s) return null;
  if (s.includes(':')) {
    const m = s.match(/^(\d+):(\d{2})$/);
    return m ? Number(m[1]) + Number(m[2]) / 60 : null;
  }
  const n = Number(s.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

export interface DayTimes {
  stages: Record<TimbratureEventType, number | null>; // minuti dal mezzanotte
  pauseMinutes: number;
  totalHours: number | null; // Partenza casa → Arrivo casa − pausa
  siteHours: number | null;  // Arrivo cantiere → Fine cantiere − pausa
  travelHours: number | null;
}

/** Calcola orari e ore di una giornata; con rounded=true usa gli orari arrotondati a 30 min. */
export function computeDayTimes(entries: Pick<TimeEntry, 'event_type' | 'event_at'>[], rounded = false): DayTimes {
  const stages = {} as Record<TimbratureEventType, number | null>;
  STAGE_ORDER.forEach((t) => (stages[t] = null));
  [...entries].sort((a, b) => a.event_at.localeCompare(b.event_at)).forEach((e) => {
    if (stages[e.event_type] == null) {
      const m = minutesOfDayRome(e.event_at);
      stages[e.event_type] = rounded ? roundToHalfHour(m) : m;
    }
  });
  const s = stages;
  const pause = s.pause_start != null && s.pause_end != null ? Math.max(0, s.pause_end - s.pause_start) : 0;
  const total = s.start_home != null && s.arrive_home != null ? Math.max(0, s.arrive_home - s.start_home - pause) / 60 : null;
  const site = s.arrive_site != null && s.leave_site != null ? Math.max(0, s.leave_site - s.arrive_site - pause) / 60 : null;
  const travel = total != null && site != null ? Math.max(0, total - site) : null;
  return { stages, pauseMinutes: pause, totalHours: total, siteHours: site, travelHours: travel };
}

export interface ExportDay { date: string; name: string; complete: boolean; entries: TimeEntry[] }

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Crea e scarica un XLSX con orari veri (hh:mm) e ore numeriche sommabili. */
export function downloadTimbratureXLSX(days: (ExportDay & { sortKey?: string })[], filename: string, rounded: boolean, sites?: Map<string, ExportSiteInfo>) {
  const withSite = !!sites;
  const header = ['Data', 'Posatore', ...(withSite ? ['Cantiere e indirizzo'] : []), 'Stato', ...STAGE_ORDER.map((t) => EVENT_LABELS[t].short),
    'Pausa (min)', 'Ore totali (viaggio incluso)', 'Ore cantiere', 'Viaggio (ore)'];
  const aoa: (string | number | null)[][] = [header];
  days.forEach((d) => {
    const t = computeDayTimes(d.entries, rounded);
    aoa.push([
      d.date, d.name, ...(withSite ? [(() => { const id = daySiteId(d.entries); const si = id ? sites!.get(id) : undefined; return si ? [si.name, si.address].filter(Boolean).join(' — ') : ''; })()] : []), d.complete ? 'Completato' : 'Incompleto',
      ...STAGE_ORDER.map((k) => {
        const v = t.stages[k];
        return v == null ? null : `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
      }),
      t.pauseMinutes,
      // Giornata incompleta: niente ore, così Ore totali = Ore cantiere + Viaggio anche nei totali.
      t.totalHours == null ? null : r2(t.totalHours),
      t.totalHours == null || t.siteHours == null ? null : r2(t.siteHours),
      t.totalHours == null || t.travelHours == null ? null : r2(t.travelHours),
    ]);
  });
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  const n = days.length;
  const firstTime = withSite ? 4 : 3, pauseCol = firstTime + STAGE_ORDER.length;
  for (let r = 1; r <= n; r++) {
    for (let c = pauseCol + 1; c <= pauseCol + 3; c++) {
      const cell = ws[XLSX.utils.encode_cell({ r, c })];
      if (cell) cell.z = '0.00';
    }
  }
  const totRow = n + 1;
  ws[XLSX.utils.encode_cell({ r: totRow, c: 0 })] = { t: 's', v: 'TOTALE' };
  for (let c = pauseCol + 1; c <= pauseCol + 3; c++) {
    const col = XLSX.utils.encode_col(c);
    ws[XLSX.utils.encode_cell({ r: totRow, c })] = { t: 'n', f: `SUM(${col}2:${col}${n + 1})`, z: '0.00' };
  }
  ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: totRow, c: pauseCol + 3 } });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, rounded ? 'Commercialista' : 'Timbrature');
  if (sites) XLSX.utils.book_append_sheet(wb, siteSummarySheet(days, sites), 'Cantieri');
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

export interface ExportSiteInfo {
  id: string; name: string; address: string; customer: string; vatNumber: string; work: string;
}

/** Cantiere prevalente di una giornata: il site_id più frequente nelle timbrature. */
export function daySiteId(entries: Pick<TimeEntry, 'site_id'>[]): string | null {
  const c = new Map<string, number>();
  entries.forEach((e) => { if (e.site_id) c.set(e.site_id, (c.get(e.site_id) ?? 0) + 1); });
  let best: string | null = null; let n = 0;
  c.forEach((v, k) => { if (v > n) { n = v; best = k; } });
  return best;
}

export interface SiteSummaryRow { siteId: string; from: string; to: string; workers: string[]; siteHours: number; totalHours: number }

/** Riepilogo per cantiere su ore arrotondate (come l'export commercialista). Date in formato YYYY-MM-DD o dd/mm/yyyy ordinabili via sortKey. */
export function buildSiteSummary(days: (ExportDay & { sortKey?: string })[]): SiteSummaryRow[] {
  const map = new Map<string, SiteSummaryRow & { fk: string; tk: string }>();
  days.forEach((d) => {
    const id = daySiteId(d.entries);
    if (!id) return;
    const t = computeDayTimes(d.entries, true);
    const key = d.sortKey ?? d.date;
    const row = map.get(id) ?? { siteId: id, from: d.date, to: d.date, fk: key, tk: key, workers: [], siteHours: 0, totalHours: 0 };
    if (key < row.fk) { row.fk = key; row.from = d.date; }
    if (key > row.tk) { row.tk = key; row.to = d.date; }
    if (!row.workers.includes(d.name)) row.workers.push(d.name);
    if (t.totalHours != null) {
      row.totalHours = r2(row.totalHours + t.totalHours);
      if (t.siteHours != null) row.siteHours = r2(row.siteHours + t.siteHours);
    }
    map.set(id, row);
  });
  return [...map.values()].map(({ fk: _f, tk: _t, ...r }) => r);
}

const hhmm = (v: number | null) => v == null ? '' : `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
const it2 = (n: number | null) => n == null ? '' : n.toFixed(2).replace('.', ',');
const siteLabel = (s?: ExportSiteInfo) => s ? [s.name, s.address].filter(Boolean).join(' — ') : '';

/** PDF con le stesse ore arrotondate dell'Excel commercialista + pagina riepilogo cantieri. */
export async function downloadTimbraturePDF(days: (ExportDay & { sortKey?: string })[], sites: Map<string, ExportSiteInfo>, filename: string, subtitle: string) {
  const { default: jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');
  const doc = new jsPDF({ orientation: 'landscape' });
  doc.setFontSize(14); doc.text('Report Timbrature Posatori (orari arrotondati alla mezz\'ora)', 14, 15);
  doc.setFontSize(10); doc.text(subtitle, 14, 22);
  let tot = 0, site = 0, travel = 0;
  const body = days.map((d) => {
    const t = computeDayTimes(d.entries, true);
    const ok = t.totalHours != null;
    if (ok) { tot += t.totalHours!; site += t.siteHours ?? 0; travel += t.travelHours ?? 0; }
    const sid = daySiteId(d.entries);
    return [d.date, d.name, siteLabel(sid ? sites.get(sid) : undefined), ...STAGE_ORDER.map((k) => hhmm(t.stages[k])), String(t.pauseMinutes),
      ok ? it2(t.totalHours) : '', ok ? it2(t.siteHours) : '', ok ? it2(t.travelHours) : ''];
  });
  autoTable(doc, {
    startY: 28,
    head: [['Data', 'Posatore', 'Cantiere e indirizzo', ...STAGE_ORDER.map((t) => EVENT_LABELS[t].short), 'Pausa', 'Ore tot.', 'Ore cant.', 'Viaggio']],
    body,
    foot: [['TOTALE', '', '', ...STAGE_ORDER.map(() => ''), '', it2(r2(tot)), it2(r2(site)), it2(r2(travel))]],
    styles: { fontSize: 7 }, columnStyles: { 2: { cellWidth: 55 } },
    headStyles: { fillColor: [30, 27, 75] }, footStyles: { fillColor: [245, 240, 232], textColor: 30 },
  });
  const summary = buildSiteSummary(days);
  if (summary.length) {
    doc.addPage(); doc.setFontSize(14); doc.text('Dati cantieri', 14, 15);
    autoTable(doc, {
      startY: 22,
      head: [['Cantiere', 'Lavorato dal', 'al', 'Cliente', 'Partita IVA', 'Indirizzo cantiere', 'Lavorazione', 'Posatori', 'Ore cant.', 'Ore tot.']],
      body: summary.map((r) => {
        const s = sites.get(r.siteId);
        return [s?.name || '—', r.from, r.to, s?.customer || '—', s?.vatNumber || '—', s?.address || '—', s?.work || '—', r.workers.join(', '), it2(r.siteHours), it2(r.totalHours)];
      }),
      styles: { fontSize: 8 }, headStyles: { fillColor: [30, 27, 75] },
    });
  }
  doc.save(`${filename}.pdf`);
}

/** Foglio "Cantieri" per l'Excel commercialista. */
export function siteSummarySheet(days: (ExportDay & { sortKey?: string })[], sites: Map<string, ExportSiteInfo>) {
  const aoa: (string | number)[][] = [['Cantiere', 'Lavorato dal', 'al', 'Cliente', 'Partita IVA', 'Indirizzo cantiere', 'Lavorazione', 'Posatori', 'Ore cantiere', 'Ore totali']];
  buildSiteSummary(days).forEach((r) => {
    const s = sites.get(r.siteId);
    aoa.push([s?.name || '—', r.from, r.to, s?.customer || '—', s?.vatNumber || '—', s?.address || '—', s?.work || '—', r.workers.join(', '), r.siteHours, r.totalHours]);
  });
  return XLSX.utils.aoa_to_sheet(aoa);
}
