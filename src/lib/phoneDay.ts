import { nextEvents, summarizeDay, type TimeEntry, type TimbratureEventType } from './timbrature';
import { pauseEndAllowedAt } from './pauseRule';

/** Data di oggi in Italia, come il valore predefinito di event_date nel database. */
export function romeDateKey(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export interface PhoneDayState {
  nextEvent: TimbratureEventType | null;
  /** Dal quale momento si può timbrare «Fine pausa»; null se non c'è una pausa aperta. */
  pauseEndAllowedAt: string | null;
  dayClosed: boolean;
  siteMinutes: number;
  travelMinutes: number;
  pauseMinutes: number;
}

type DayEntry = Pick<TimeEntry, 'event_type' | 'event_at'>;

/** Stato della giornata dell'operaio sul telefono: stesse regole della console sul sito. */
export function phoneDayState(entries: DayEntry[]): PhoneDayState {
  const sorted = [...entries].sort((a, b) => new Date(a.event_at).getTime() - new Date(b.event_at).getTime());
  const last = sorted.length ? sorted[sorted.length - 1]!.event_type : null;
  const next = nextEvents(last, sorted as TimeEntry[])[0] ?? null;
  const allowed = next === 'pause_end' ? pauseEndAllowedAt(sorted) : null;
  const s = summarizeDay(sorted as TimeEntry[]);
  return {
    nextEvent: next,
    pauseEndAllowedAt: allowed ? allowed.toISOString() : null,
    dayClosed: sorted.some((e) => e.event_type === 'arrive_home'),
    siteMinutes: s.siteMinutes,
    travelMinutes: s.travelMinutes,
    pauseMinutes: s.pauseMinutes,
  };
}

/** La tappa richiesta dal telefono è accettata solo se è la prossima prevista. */
export function isExpectedEvent(entries: DayEntry[], requested: TimbratureEventType): boolean {
  return phoneDayState(entries).nextEvent === requested;
}

/** Saluto di fine giornata: prossimo giorno lavorativo (salta sabato e domenica). */
export function nextWorkingDay(from: Date = new Date()): Date {
  const d = new Date(from);
  do d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6);
  return d;
}
