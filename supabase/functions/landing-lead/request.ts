/** Site-survey request sent by the public form: validation and the text of the owner notifications. */

export interface SurveyRequest {
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  workType: string;
  surfaceSqm: number | null;
  preferredTime: string;
  message: string;
  language: string;
  sourcePage: string;
}

const LANGS = ["it", "en", "de", "fr"];

function clean(input: unknown, max: number): string {
  return typeof input === "string" ? input.trim().slice(0, max) : "";
}

export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

export function parseSurveyRequest(raw: unknown): { ok: true; value: SurveyRequest } | { ok: false; error: string } {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const name = clean(r.name, 120);
  const phone = clean(r.phone, 40);
  const email = clean(r.email, 255);
  if (!name || !phone) return { ok: false, error: "Nome e telefono sono obbligatori." };
  if (phone.replace(/\D/g, "").length < 6) return { ok: false, error: "Numero di telefono non valido." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Email non valida." };

  const sqmRaw = typeof r.surfaceSqm === "number" ? r.surfaceSqm : Number(String(r.surfaceSqm ?? "").replace(",", "."));
  const surfaceSqm = Number.isFinite(sqmRaw) && sqmRaw > 0 && sqmRaw <= 100000 ? Math.round(sqmRaw * 10) / 10 : null;
  const language = clean(r.language, 5).toLowerCase();
  const sourcePage = clean(r.sourcePage, 200);

  return {
    ok: true,
    value: {
      name, phone, email,
      city: clean(r.city, 120),
      address: clean(r.address, 200),
      workType: clean(r.workType, 120),
      surfaceSqm,
      preferredTime: clean(r.preferredTime, 120),
      message: clean(r.message, 3000),
      language: LANGS.includes(language) ? language : "it",
      sourcePage: sourcePage.startsWith("/") ? sourcePage : "",
    },
  };
}

/** Plain summary kept on the lead and its reminder. */
export function surveySummary(r: SurveyRequest): string {
  return [
    "Richiesta di sopralluogo dal sito",
    `Lavoro: ${r.workType || "non specificato"}`,
    `Luogo: ${[r.address, r.city].filter(Boolean).join(", ") || "non specificato"}`,
    r.surfaceSqm ? `Superficie: circa ${r.surfaceSqm} m²` : "",
    r.preferredTime ? `Quando richiamare: ${r.preferredTime}` : "",
    r.message ? `\nMessaggio: ${r.message}` : "",
  ].filter(Boolean).join("\n");
}

/** Telegram message (HTML parse mode) with every field the visitor filled in. */
export function surveyTelegramText(r: SurveyRequest): string {
  const row = (label: string, value: string) => (value ? `<b>${label}:</b> ${esc(value)}\n` : "");
  return (
    `📐 <b>Nuova richiesta di sopralluogo</b>\n\n` +
    row("Nome", r.name) +
    row("Telefono", r.phone) +
    row("Email", r.email) +
    row("Città", r.city) +
    row("Indirizzo", r.address) +
    row("Lavoro", r.workType) +
    row("Superficie", r.surfaceSqm ? `circa ${r.surfaceSqm} m²` : "") +
    row("Quando richiamare", r.preferredTime) +
    row("Lingua", r.language !== "it" ? r.language.toUpperCase() : "") +
    row("Pagina", r.sourcePage) +
    (r.message ? `\n"${esc(r.message)}"\n` : "") +
    `\n👉 Aperta nel CRM, sezione Sopralluoghi`
  );
}
