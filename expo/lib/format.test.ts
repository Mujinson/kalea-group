import { expect, test } from "bun:test";

import { formatCountdown, formatEuro, formatHM, formatWhen } from "./format";

test("ore e minuti", () => {
  expect(formatHM(485)).toBe("8h 05m");
  expect(formatHM(480)).toBe("8h");
  expect(formatHM(0)).toBe("0h");
});

test("euro senza centesimi, con punto delle migliaia e segno meno", () => {
  expect(formatEuro(12345.6)).toBe("12.346 €");
  expect(formatEuro(-2187.15)).toBe("−2.187 €");
});

test("conto alla rovescia della pausa", () => {
  expect(formatCountdown(15 * 60_000)).toBe("15:00");
  expect(formatCountdown(1_500)).toBe("00:02");
  expect(formatCountdown(-5)).toBe("00:00");
});

test("quando è arrivato un contatto", () => {
  const now = new Date(2026, 11, 21, 12, 0);
  expect(formatWhen(new Date(2026, 11, 21, 10, 32).toISOString(), now)).toBe("oggi 10:32");
  expect(formatWhen(new Date(2026, 11, 20, 18, 4).toISOString(), now)).toBe("ieri 18:04");
  expect(formatWhen(new Date(2026, 11, 12, 9, 0).toISOString(), now)).toBe("12 dic");
});
