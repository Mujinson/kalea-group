// Cronoprogramma helpers: phase cascading and conflict detection (dates YYYY-MM-DD).
export type Window = { id: string; start: string; end: string };
export type Phase = { id: string; site_id: string; name: string; start_date: string; end_date: string; depends_on: string | null; sort: number };

const DAY = 86400000;
const t = (d: string) => new Date(`${d}T12:00:00Z`).getTime();
export const addDays = (d: string, n: number) => new Date(t(d) + n * DAY).toISOString().slice(0, 10);
export const diffDays = (a: string, b: string) => Math.round((t(b) - t(a)) / DAY);
export const overlaps = (a: { start: string; end: string }, b: { start: string; end: string }) => a.start <= b.end && b.start <= a.end;

/** After moving one phase, push dependent phases so each starts after the one it depends on. Never pulls them earlier. */
export function cascadePhases(phases: Phase[]): Phase[] {
  const byId = new Map(phases.map((p) => [p.id, { ...p }]));
  let changed = true;
  for (let guard = 0; changed && guard < 50; guard++) {
    changed = false;
    for (const p of byId.values()) {
      const dep = p.depends_on ? byId.get(p.depends_on) : null;
      if (dep && p.start_date <= dep.end_date) {
        const len = diffDays(p.start_date, p.end_date);
        p.start_date = addDays(dep.end_date, 1);
        p.end_date = addDays(p.start_date, len);
        changed = true;
      }
    }
  }
  return phases.map((p) => byId.get(p.id)!);
}

export type Assignment = { id: string; crew_id: string; site_id: string; start_date: string; end_date: string };

/** Crew booked on two sites in overlapping periods. Returns assignment ids in conflict. */
export function crewConflicts(assignments: Assignment[]): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i < assignments.length; i++)
    for (let j = i + 1; j < assignments.length; j++) {
      const a = assignments[i]!, b = assignments[j]!;
      if (a.crew_id === b.crew_id && a.site_id !== b.site_id &&
        overlaps({ start: a.start_date, end: a.end_date }, { start: b.start_date, end: b.end_date })) { out.add(a.id); out.add(b.id); }
    }
  return out;
}
