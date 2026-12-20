import { useState } from "react";
import { Link, useLocation } from "@/lib/router-compat";
import { z } from "zod";
import { Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "@/i18n/useTranslation";
import { sopralluogoCopy } from "@/i18n/pages/sopralluogo";
import { trackGenerateLead } from "@/lib/analytics";
import { fieldError, fieldInput, fieldLabel } from "./formStyles";

const schema = z.object({
  name: z.string().trim().min(1, "required").max(120),
  phone: z.string().trim().max(40).refine((v) => v.replace(/\D/g, "").length >= 6, "phone"),
  email: z.union([z.literal(""), z.string().trim().email("email").max(255)]),
  city: z.string().trim().min(1, "required").max(120),
  address: z.string().trim().max(200),
  message: z.string().trim().max(3000),
});

const empty = { name: "", phone: "", email: "", city: "", address: "", workType: "", surfaceSqm: "", preferredTime: "", message: "", honeypot: "" };
type Field = keyof typeof empty | "privacy";

/** Site-survey request: stored for the CRM "Sopralluoghi" page and sent to Telegram by the landing-lead function. */
const SopralluogoForm = () => {
  const { language } = useTranslation();
  const { pathname } = useLocation();
  const all = sopralluogoCopy[language];
  const c = all.form;
  const [values, setValues] = useState(empty);
  const [privacy, setPrivacy] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sendError, setSendError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));
  const messageFor = (code: string) => (code === "phone" ? c.errorPhone : code === "email" ? c.errorEmail : c.errorRequired);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError("");
    const parsed = schema.safeParse(values);
    const next: Partial<Record<Field, string>> = {};
    if (!parsed.success) for (const issue of parsed.error.issues) next[issue.path[0] as Field] ??= messageFor(issue.message);
    if (!privacy) next.privacy = c.errorPrivacy;
    setErrors(next);
    if (Object.keys(next).length) return;

    setSending(true);
    try {
      // The CRM reads work type and call-back time in Italian, whatever the visitor's language.
      const it = sopralluogoCopy.it.form;
      const { error } = await supabase.functions.invoke("landing-lead", {
        body: {
          ...values,
          workType: values.workType === "" ? "" : it.workTypes[Number(values.workType)],
          preferredTime: values.preferredTime === "" ? "" : it.times[Number(values.preferredTime)],
          language,
          sourcePage: pathname,
        },
      });
      if (error) throw error;
      trackGenerateLead({ source: "site_survey_form", method: "form" });
      setDone(true);
    } catch {
      setSendError(c.errorSend);
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div role="status" className="border-t border-foreground/15 py-12">
        <Check aria-hidden className="mb-6 h-10 w-10 text-kalea-tan" strokeWidth={1.2} />
        <h3 className="font-heading text-[clamp(2rem,4vw,3rem)] font-light leading-tight">{c.doneTitle}</h3>
        <p className="mt-4 max-w-md text-lg font-light leading-relaxed text-foreground/75">
          {c.doneText} <a href="tel:+393520351738" className="whitespace-nowrap underline underline-offset-4">+39 352 035 1738</a>
        </p>
      </div>
    );
  }

  const text = (key: "name" | "phone" | "email" | "city" | "address", opts: { type?: string; required?: boolean; autoComplete?: string; max: number }) => (
    <div>
      <label htmlFor={`sv-${key}`} className={fieldLabel}>
        {c[key]} {opts.required ? "*" : <span className="normal-case tracking-normal text-foreground/45">({c.optional})</span>}
      </label>
      <input
        id={`sv-${key}`} type={opts.type ?? "text"} value={values[key]} onChange={set(key)} maxLength={opts.max} autoComplete={opts.autoComplete}
        aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `sv-${key}-error` : undefined} className={fieldInput}
      />
      {errors[key] && <p id={`sv-${key}-error`} className={fieldError}>{errors[key]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-9">
      <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
        {text("name", { required: true, autoComplete: "name", max: 120 })}
        {text("phone", { type: "tel", required: true, autoComplete: "tel", max: 40 })}
        {text("email", { type: "email", autoComplete: "email", max: 255 })}
        {text("city", { required: true, autoComplete: "address-level2", max: 120 })}
      </div>
      {text("address", { autoComplete: "street-address", max: 200 })}

      <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
        <div>
          <label htmlFor="sv-workType" className={fieldLabel}>{c.workType}</label>
          <select id="sv-workType" value={values.workType} onChange={set("workType")} className={`${fieldInput} cursor-pointer`}>
            <option value="">{c.workTypePlaceholder}</option>
            {c.workTypes.map((w, i) => <option key={w} value={i}>{w}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="sv-surface" className={fieldLabel}>{c.surface}</label>
          <input id="sv-surface" type="number" inputMode="decimal" min={1} max={100000} value={values.surfaceSqm} onChange={set("surfaceSqm")} className={fieldInput} />
        </div>
      </div>

      <fieldset>
        <legend className={fieldLabel}>{c.preferredTime}</legend>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {c.times.map((label, i) => {
            const on = values.preferredTime === String(i);
            return (
              <button
                key={label} type="button" aria-pressed={on}
                onClick={() => setValues((v) => ({ ...v, preferredTime: on ? "" : String(i) }))}
                className={`min-h-[44px] rounded-full border px-5 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${on ? "border-foreground bg-foreground text-background" : "border-foreground/25 text-foreground hover:border-foreground"}`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="sv-message" className={fieldLabel}>
          {c.message} <span className="normal-case tracking-normal text-foreground/45">({c.optional})</span>
        </label>
        <textarea id="sv-message" rows={4} value={values.message} onChange={set("message")} maxLength={3000} placeholder={c.messagePlaceholder} className={`${fieldInput} resize-y`} />
      </div>

      {/* Honeypot: hidden from people, filled in by bots. */}
      <input type="text" value={values.honeypot} onChange={set("honeypot")} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-foreground/75">
          <input
            type="checkbox" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} aria-invalid={!!errors.privacy}
            className="mt-1 h-4 w-4 shrink-0 accent-[hsl(var(--foreground))]"
          />
          <span>{c.privacyBefore} <Link to={`/${language}/privacy`} className="underline underline-offset-4">{c.privacyLink}</Link> *</span>
        </label>
        {errors.privacy && <p className={fieldError}>{errors.privacy}</p>}
      </div>

      {sendError && <p role="alert" className={fieldError}>{sendError}</p>}

      <button
        type="submit" disabled={sending}
        className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-foreground px-8 py-4 text-sm font-medium uppercase tracking-[0.16em] text-background transition-colors hover:bg-foreground/90 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground sm:w-auto"
      >
        {sending ? c.sending : c.submit}
      </button>
    </form>
  );
};

export default SopralluogoForm;
