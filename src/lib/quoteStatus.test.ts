/// <reference types="node" />
import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { buildQuoteStatusUpdate, quoteStatusLabel } from "./quoteStatus";

describe("stato preventivo", () => {
  test("Inviato aggiorna subito lo stato condiviso e registra la data di invio", () => {
    assert.deepEqual(
      buildQuoteStatusUpdate("inviato", "draft", "2026-12-12T10:00:00.000Z"),
      { status: "sent", sent_date: "2026-12-12T10:00:00.000Z" },
    );
    assert.equal(quoteStatusLabel("sent"), "Inviato");
  });

  test("il salvataggio completo usa lo stesso stato Inviato", () => {
    assert.equal(buildQuoteStatusUpdate("inviato", "sent").status, "sent");
  });

  test("Accettato non riapre un preventivo già convertito o fatturato", () => {
    assert.equal(buildQuoteStatusUpdate("accettato", "converted").status, "converted");
    assert.equal(buildQuoteStatusUpdate("accettato", "invoiced").status, "invoiced");
  });
});
