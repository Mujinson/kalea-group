// Formati in italiano scritti a mano: uguali su iPhone, Android e in anteprima.
const WEEKDAYS = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const MONTHS = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const MONTHS_SHORT = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
const two = (n: number) => String(n).padStart(2, "0");

/** 485 → "8h 05m"; 0 → "0h". */
export function formatHM(minutes: number): string {
  if (!minutes || minutes < 0) return "0h";
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m === 0 ? `${h}h` : `${h}h ${two(m)}m`;
}

/** "14:05" nell'ora del telefono. */
export function formatClock(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return `${two(d.getHours())}:${two(d.getMinutes())}`;
}

/** "lunedì 21 dicembre". */
export function formatLongDate(d: Date = new Date()): string {
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** Il saluto dell'ora: "Buongiorno" fino alle 18, poi "Buonasera" (anche di notte). */
export function greeting(d: Date = new Date()): string {
  const h = d.getHours();
  return h >= 5 && h < 18 ? "Buongiorno" : "Buonasera";
}

/** "Gabriel Vladu" → "Gabriel"; senza nome → null. */
export function firstName(name: string | null | undefined): string | null {
  const first = name?.trim().split(/\s+/)[0];
  return first ? first : null;
}

export function monthName(d: Date = new Date()): string {
  return MONTHS[d.getMonth()] ?? "";
}

/** "21 dic" da una data "2026-12-21" o da un istante. */
export function formatShortDate(value: string | null): string {
  if (!value) return "";
  const d = value.length === 10 ? new Date(`${value}T12:00:00`) : new Date(value);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

/** "oggi 10:32", "ieri 18:04", "12 dic". */
export function formatWhen(value: string, now: Date = new Date()): string {
  const d = new Date(value);
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 86_400_000);
  if (diff === 0) return `oggi ${formatClock(d)}`;
  if (diff === 1) return `ieri ${formatClock(d)}`;
  return formatShortDate(value);
}

/** 12345.6 → "12.346 €" (senza centesimi: sul telefono si legge il colpo d'occhio). */
export function formatEuro(value: number): string {
  const n = Math.round(Math.abs(value));
  const grouped = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${value < 0 ? "−" : ""}${grouped} €`;
}

/** mm:ss per il conto alla rovescia della pausa. */
export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${two(Math.floor(s / 60))}:${two(s % 60)}`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}
