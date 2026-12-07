// Scheduling helpers shared by the assistant and reminders (dates YYYY-MM-DD).
import { addWorkingDays, isWorkingDay, ymd } from "./workdays.ts";

const parse = (s: string) => new Date(`${s}T12:00:00Z`);

/** Working days in [start, end] inclusive. */
export function countWorkingDays(start: string, end: string): number {
  let n = 0;
  const d = parse(start);
  const e = parse(end);
  while (d <= e) { if (isWorkingDay(ymd(d))) n++; d.setUTCDate(d.getUTCDate() + 1); }
  return n;
}

/** First working day on or after date. */
export function nextWorkingDay(date: string): string {
  return isWorkingDay(date) ? date : addWorkingDays(date, 1);
}

/** End date of a job of `days` working days starting at `start`. */
export function endAfterWorkingDays(start: string, days: number): string {
  const s = nextWorkingDay(start);
  return days <= 1 ? s : addWorkingDays(s, days - 1);
}

/** Move a job to a new start keeping its length in working days. */
export function shiftKeepingDuration(oldStart: string, oldEnd: string | null, newStart: string) {
  const days = oldEnd ? Math.max(1, countWorkingDays(oldStart, oldEnd)) : 1;
  return { start: newStart, end: oldEnd ? endAfterWorkingDays(newStart, days) : null, workingDays: days };
}

export type Busy = { start: string; end: string };

/** First window of `days` consecutive working days from `from` that overlaps no busy period. */
export function firstFreeSlot(busy: Busy[], days: number, from: string, horizonDays = 365) {
  let start = nextWorkingDay(from);
  for (let i = 0; i < horizonDays; i++) {
    const end = endAfterWorkingDays(start, days);
    const clash = busy.find((b) => b.start <= end && b.end >= start);
    if (!clash) return { start, end };
    start = nextWorkingDay(ymd(new Date(parse(clash.end).getTime() + 86400000)));
  }
  return null;
}

/** Date `n` working days before `date`. */
export function workingDaysBefore(date: string, n: number): string {
  const d = parse(date);
  let k = 0;
  while (k < n) { d.setUTCDate(d.getUTCDate() - 1); if (isWorkingDay(ymd(d))) k++; }
  return ymd(d);
}
