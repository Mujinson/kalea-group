/** Regola pausa: tra "Inizio pausa" e "Fine pausa" devono passare almeno 15 minuti. */
export const MIN_PAUSE_MINUTES = 15;

type PauseEntry = { event_type: string; event_at: string };

/** Ultimo "Inizio pausa" ancora aperto (senza una "Fine pausa" successiva). */
export function openPauseStart(entries: PauseEntry[]): Date | null {
  const sorted = [...entries].sort((a, b) => new Date(a.event_at).getTime() - new Date(b.event_at).getTime());
  let start: string | null = null;
  for (const e of sorted) {
    if (e.event_type === 'pause_start') start = e.event_at;
    else if (e.event_type === 'pause_end') start = null;
  }
  return start ? new Date(start) : null;
}

/** Momento dal quale si può timbrare "Fine pausa"; null se non c'è una pausa aperta. */
export function pauseEndAllowedAt(entries: PauseEntry[]): Date | null {
  const start = openPauseStart(entries);
  return start ? new Date(start.getTime() + MIN_PAUSE_MINUTES * 60_000) : null;
}

/** Millisecondi che mancano prima di poter timbrare "Fine pausa" (0 = si può timbrare). */
export function pauseEndWaitMs(entries: PauseEntry[], now: Date = new Date()): number {
  const allowed = pauseEndAllowedAt(entries);
  return allowed ? Math.max(0, allowed.getTime() - now.getTime()) : 0;
}

/** Il database rifiuta la "Fine pausa" troppo vicina con questo codice nel messaggio. */
export function isPauseTooShortError(message: unknown): boolean {
  return typeof message === 'string' && message.includes('PAUSA_MINIMA');
}

/** mm:ss per il conto alla rovescia. */
export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
