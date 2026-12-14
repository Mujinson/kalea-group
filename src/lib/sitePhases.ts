/** Fasi cantiere stile Kanban. Lo stato storico (status) resta e viene allineato da un trigger nel database. */
export type SitePhase = 'programmato' | 'materiale_ordinato' | 'in_corso' | 'sospeso' | 'finito' | 'da_fatturare' | 'chiuso' | 'annullato';

export const SITE_PHASES: { value: SitePhase; label: string; color: string }[] = [
  { value: 'programmato', label: 'Programmato', color: 'bg-slate-400' },
  { value: 'materiale_ordinato', label: 'Materiale ordinato', color: 'bg-sky-500' },
  { value: 'in_corso', label: 'In corso', color: 'bg-amber-500' },
  { value: 'sospeso', label: 'Sospeso', color: 'bg-orange-600' },
  { value: 'finito', label: 'Finito', color: 'bg-emerald-500' },
  { value: 'da_fatturare', label: 'Da fatturare', color: 'bg-violet-500' },
  { value: 'chiuso', label: 'Chiuso', color: 'bg-emerald-800' },
];
export const CANCELLED_PHASE = { value: 'annullato' as SitePhase, label: 'Annullato', color: 'bg-red-500' };

const FROM_STATUS: Record<string, SitePhase> = {
  pianificato: 'programmato', programmato: 'programmato', da_iniziare: 'programmato',
  in_corso: 'in_corso', attivo: 'in_corso', meta_lavori: 'in_corso', iniziato: 'in_corso',
  sospeso: 'sospeso', in_pausa: 'sospeso',
  completato: 'finito', finito: 'finito', chiuso: 'chiuso', annullato: 'annullato',
};

/** Fase effettiva: colonna phase, altrimenti dedotta dallo stato storico (stessa regola della funzione SQL). */
export function resolveSitePhase(phase?: string | null, status?: string | null): SitePhase {
  if (phase && (SITE_PHASES.some((p) => p.value === phase) || phase === 'annullato')) return phase as SitePhase;
  return FROM_STATUS[(status || '').toLowerCase()] || 'programmato';
}

export function sitePhaseLabel(p: SitePhase) {
  return [...SITE_PHASES, CANCELLED_PHASE].find((x) => x.value === p)?.label || p;
}

export type PhaseFilter = 'programmati' | 'in_corso' | 'finiti' | 'tutti';
export function phaseMatchesFilter(p: SitePhase, f: PhaseFilter) {
  if (f === 'tutti') return true;
  if (f === 'programmati') return p === 'programmato' || p === 'materiale_ordinato';
  if (f === 'in_corso') return p === 'in_corso' || p === 'sospeso';
  return p === 'finito' || p === 'da_fatturare' || p === 'chiuso';
}

/** Regola automazione: per passare a Finito/Da fatturare/Chiuso servono foto DOPO e verbale di fine lavori. */
export function finishBlockers(next: SitePhase, afterPhotos: number, hasClosingReport: boolean): string[] {
  if (!['finito', 'da_fatturare', 'chiuso'].includes(next)) return [];
  const out: string[] = [];
  if (afterPhotos < 1) out.push('almeno una foto DOPO');
  if (!hasClosingReport) out.push('il verbale di fine lavori');
  return out;
}

/** Regola automazione: tutte le fatture incassate e venduto coperto → Chiuso. */
export function shouldAutoClose(phase: SitePhase, invoiced: number, collected: number, sold: number) {
  return (phase === 'finito' || phase === 'da_fatturare') && invoiced > 0 && collected + 0.5 >= invoiced && collected + 0.5 >= sold;
}

