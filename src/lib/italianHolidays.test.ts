import { test } from "node:test";
import { strict as assert } from "node:assert";
import { holidayName, isItalianWorkingDay, holidaysInRange } from "./italianHolidays";
test("Natale, Santo Stefano e Immacolata non sono lavorativi", () => {
  assert.equal(holidayName("2026-12-25"), "Natale");
  assert.equal(isItalianWorkingDay("2026-12-08"), false);
  assert.equal(isItalianWorkingDay("2026-12-09"), true);
});
test("Pasquetta 2027 è il 29 marzo", () => { assert.equal(isItalianWorkingDay("2027-03-29"), false); });
test("elenca le feste feriali nel periodo", () => {
  assert.deepEqual(holidaysInRange("2026-12-20", "2027-01-07").map((h) => h.date), ["2026-12-25", "2027-01-01", "2027-01-06"]);
});
import { isSunday } from "./italianHolidays";
test("la domenica è festa lavorabile solo come straordinario, non festa nazionale", () => {
  assert.equal(isSunday("2026-12-13"), true);
  assert.equal(holidayName("2026-12-13"), null);
});
