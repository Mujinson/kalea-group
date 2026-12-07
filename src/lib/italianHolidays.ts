// Festività nazionali italiane (date YYYY-MM-DD). Fonte unica per calendari, planner e giorni lavorativi.
const pad = (v: number) => String(v).padStart(2, "0");
const FIXED: Record<string, string> = {
  "01-01": "Capodanno", "01-06": "Epifania", "04-25": "Festa della Liberazione", "05-01": "Festa dei Lavoratori",
  "06-02": "Festa della Repubblica", "08-15": "Ferragosto", "11-01": "Ognissanti", "12-08": "Immacolata Concezione",
  "12-25": "Natale", "12-26": "Santo Stefano",
};
function easter(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(Date.UTC(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1));
}
const iso = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const cache = new Map<number, Map<string, string>>();
export function italianHolidays(year: number): Map<string, string> {
  let m = cache.get(year);
  if (!m) {
    m = new Map(Object.entries(FIXED).map(([md, n]) => [`${year}-${md}`, n]));
    const e = easter(year); m.set(iso(e), "Pasqua");
    e.setUTCDate(e.getUTCDate() + 1); m.set(iso(e), "Lunedì dell'Angelo (Pasquetta)");
    cache.set(year, m);
  }
  return m;
}
/** Nome della festività, o null. Accetta "YYYY-MM-DD" o Date (data locale). */
export function holidayName(date: string | Date): string | null {
  const s = typeof date === "string" ? date.slice(0, 10) : `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return italianHolidays(Number(s.slice(0, 4))).get(s) ?? null;
}
export function isWeekend(date: string) { const w = new Date(`${date}T12:00:00Z`).getUTCDay(); return w === 0 || w === 6; }
export function isItalianWorkingDay(date: string) { return !isWeekend(date) && !holidayName(date); }
/** Festività che cadono nei giorni feriali tra start e end inclusi. */
export function holidaysInRange(start: string, end: string): { date: string; name: string }[] {
  const out: { date: string; name: string }[] = [];
  const d = new Date(`${start}T12:00:00Z`);
  for (let g = 0; iso(d) <= end && g < 800; g++) { const k = iso(d); const n = holidayName(k); if (n && !isWeekend(k)) out.push({ date: k, name: n }); d.setUTCDate(d.getUTCDate() + 1); }
  return out;
}

/** Domenica: festiva ma lavorabile solo per urgenze, come straordinario. */
export function isSunday(date: string | Date) {
  return typeof date === "string" ? new Date(`${date.slice(0, 10)}T12:00:00Z`).getUTCDay() === 0 : date.getDay() === 0;
}
export const SUNDAY_LABEL = "Domenica · solo urgenze (straordinario)";
