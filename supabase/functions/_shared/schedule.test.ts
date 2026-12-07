import { expect, test } from "bun:test";
import { firstFreeSlot, shiftKeepingDuration, workingDaysBefore, countWorkingDays } from "./schedule.ts";

test("spostare un cantiere mantiene i giorni lavorativi", () => {
  // 9/12/2026 mer → 15/12 mar: 5 giorni lavorativi (8/12 festa esclusa)
  const r = shiftKeepingDuration("2026-12-09", "2026-12-15", "2026-12-14");
  expect(r.workingDays).toBe(countWorkingDays("2026-12-09", "2026-12-15"));
  expect(r.end).toBe("2026-12-18");
});

test("primo spazio libero di 6 giorni salta i cantieri occupati e i weekend", () => {
  const r = firstFreeSlot([{ start: "2026-12-14", end: "2026-12-24" }], 6, "2026-12-14");
  // dopo il 24: 25,26 festivi, 27 dom → 28,29,30,31, 1/1 festa, 4/1, 5/1
  expect(r).toEqual({ start: "2026-12-28", end: "2027-01-05" });
});

test("avviso 2 giorni lavorativi prima: inizio lunedì 14 → giovedì 10", () => {
  expect(workingDaysBefore("2026-12-14", 2)).toBe("2026-12-10");
});
