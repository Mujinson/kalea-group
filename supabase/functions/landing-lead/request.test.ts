import { describe, expect, it } from "bun:test";
import { parseSurveyRequest, surveyTelegramText } from "./request.ts";

const full = {
  name: "Mario Rossi", phone: "+39 333 1234567", email: "mario@example.com", city: "Brescia", address: "Via Roma 1",
  workType: "Fornitura e posa pavimento", surfaceSqm: "62,5", preferredTime: "Mattina", message: "Soggiorno <60 mq>",
  language: "de", sourcePage: "/de/parquet",
};

describe("richiesta di sopralluogo", () => {
  it("richiede nome e telefono", () => {
    expect(parseSurveyRequest({ name: "Mario" }).ok).toBe(false);
    expect(parseSurveyRequest({ phone: "+39 333 1234567" }).ok).toBe(false);
    expect(parseSurveyRequest({ name: "Mario", phone: "12" }).ok).toBe(false);
  });

  it("rifiuta un'email scritta male ma accetta la richiesta senza email", () => {
    expect(parseSurveyRequest({ ...full, email: "mario@" }).ok).toBe(false);
    expect(parseSurveyRequest({ ...full, email: "" }).ok).toBe(true);
  });

  it("manda su Telegram tutti i dati inseriti", () => {
    const parsed = parseSurveyRequest(full);
    if (!parsed.ok) throw new Error(parsed.error);
    expect(parsed.value.surfaceSqm).toBe(62.5);
    const text = surveyTelegramText(parsed.value);
    for (const piece of ["Mario Rossi", "+39 333 1234567", "mario@example.com", "Brescia", "Via Roma 1", "Fornitura e posa pavimento", "62.5 m²", "Mattina", "DE", "/de/parquet"]) {
      expect(text).toContain(piece);
    }
    expect(text).toContain("Soggiorno &lt;60 mq&gt;");
  });
});
