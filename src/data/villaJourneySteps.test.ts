import { test } from "node:test";
import { strict as assert } from "node:assert";
import { VILLA_JOURNEY_STEPS } from "./villaJourneySteps";

const HOMEPAGE_CARD_ROUTES = new Set([
  "/parquet",
  "/cladding",
  "/externo",
  "/sopraelevati",
  "/servizi/levigatura-verniciatura-oliatura",
  "/kalea-elements",
]);

test("ogni fase collega solo una delle sei pagine delle card attuali", () => {
  for (const step of VILLA_JOURNEY_STEPS) {
    assert.equal(HOMEPAGE_CARD_ROUTES.has(step.routePath), true);
  }
});

test("tutte le fasi interne precedono struttura esterna, decking e cladding", () => {
  let lastInterior = -1;
  VILLA_JOURNEY_STEPS.forEach((step, index) => {
    if (step.zone === "shell" || step.zone === "interior") lastInterior = index;
  });
  const firstExterior = VILLA_JOURNEY_STEPS.findIndex(
    (step) => step.zone === "substructure" || step.zone === "decking" || step.zone === "cladding",
  );

  assert.ok(lastInterior < firstExterior);
});

test("le fasi sono contigue e coprono tutta la sequenza di scorrimento", () => {
  assert.equal(VILLA_JOURNEY_STEPS[0]!.start, 0);
  for (let index = 1; index < VILLA_JOURNEY_STEPS.length; index += 1) {
    assert.ok(Math.abs(VILLA_JOURNEY_STEPS[index]!.start - VILLA_JOURNEY_STEPS[index - 1]!.end) < 0.000001);
  }
  assert.ok((VILLA_JOURNEY_STEPS.at(-1)?.end ?? 0) >= 1);
});
