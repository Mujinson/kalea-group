import { motion } from "framer-motion";
import { ArrowUpRight, Paperclip, X } from "lucide-react";
import { Link } from "@/lib/router-compat";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/i18n/useTranslation";
import { supabase } from "@/integrations/supabase/client";
import SEOHead from "@/components/SEOHead";
import { trackGenerateLead } from "@/lib/analytics";
import { sopralluogoCopy } from "@/i18n/pages/sopralluogo";
import { fieldInput, fieldLabel } from "@/components/site/formStyles";

// Warm tan ridged background — same identity as ChiSiamoManifesto
const tanBgStyle: React.CSSProperties = {
  backgroundColor: "hsl(34 32% 68%)",
  backgroundImage:
    "repeating-linear-gradient(0deg, rgba(74,42,19,0.10) 0px, rgba(74,42,19,0.10) 1px, transparent 1px, transparent 6px), radial-gradient(circle at 15% 8%, rgba(74,42,19,0.10), transparent 55%), radial-gradient(circle at 85% 92%, rgba(74,42,19,0.08), transparent 55%)",
};

const eyebrow = "mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs";

const interestKeys = [
  "parquet",
  "externo",
  "kaleaElements",
  "sopraelevati",
  "partnership",
  "other",
] as const;

const Contatti = () => {
  const { t, language } = useTranslation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    nome: "",
    cognome: "",
    email: "",
    telefono: "",
    tipoUtente: "",
    interessi: [] as string[],
    messaggio: "",
    privacy: false,
  });
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const band = sopralluogoCopy[language].band;

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = "";
    if (!picked.length) return;
    const valid: File[] = [];
    for (const f of picked) {
      if (f.size > 10 * 1024 * 1024) {
        toast({ title: "File troppo grande", description: `${f.name} supera 10 MB.`, variant: "destructive" });
        continue;
      }
      valid.push(f);
    }
    setAttachments((prev) => [...prev, ...valid].slice(0, 5));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.privacy) {
      toast({
        title: t("contacts.errorTitle"),
        description: t("contacts.errorMessage"),
        variant: "destructive",
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("name", formData.nome);
      payload.append("surname", formData.cognome);
      payload.append("email", formData.email);
      payload.append("phone", formData.telefono);
      payload.append("userType", formData.tipoUtente);
      payload.append("interests", JSON.stringify(formData.interessi));
      payload.append("message", formData.messaggio);
      payload.append("language", language);
      attachments.forEach((file) => payload.append("files", file));

      const { error } = await supabase.functions.invoke("send-contact-email", { body: payload });
      if (error) throw error;
      trackGenerateLead({
        source: "contact_form",
        method: "email",
        user_type: formData.tipoUtente || undefined,
        interests: formData.interessi,
      });
      toast({
        title: t("contacts.successTitle"),
        description: t("contacts.successMessage"),
      });
      setFormData({
        nome: "",
        cognome: "",
        email: "",
        telefono: "",
        tipoUtente: "",
        interessi: [],
        messaggio: "",
        privacy: false,
      });
      setAttachments([]);
    } catch (error) {
      console.error("Error sending email:", error);
      toast({
        title: "Errore",
        description: "Si è verificato un errore nell'invio del messaggio. Riprova più tardi.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInterestToggle = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interessi: prev.interessi.includes(interest)
        ? prev.interessi.filter((i) => i !== interest)
        : [...prev.interessi, interest],
    }));
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Contatti — Kalēa® | Architetti, Designer, Imprese"
        description="Architetti, interior designer, geometri, imprese edili, rivenditori e privati: contatta Kalēa® per informazioni, campioni, preventivi e collaborazioni."
        keywords="contatti Kalēa, diventa partner, architetti, interior designer, geometri, imprese edili, privati, preventivo pavimenti"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: "Kalēa – Surface Systems®", legalName: "Kalea Group S.r.l.",
          url: "https://www.kalea.space",
          telephone: ["+39 352 035 1738", "+39 339 473 0218"],
          email: "info@kalea.space",
          image: "https://www.kalea.space/favicon-k-512.png",
          address: {
            "@type": "PostalAddress",
            streetAddress: "Via Generale Bernasconi, 8A",
            postalCode: "25015",
            addressLocality: "Desenzano del Garda",
            addressRegion: "BS",
            addressCountry: "IT",
          },
          geo: { "@type": "GeoCoordinates", latitude: 45.4622, longitude: 10.535 },
          openingHoursSpecification: [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
              opens: "08:00",
              closes: "12:00",
            },
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
              opens: "13:30",
              closes: "18:00",
            },
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: "Saturday",
              opens: "08:00",
              closes: "12:00",
            },
          ],
          areaServed: ["Desenzano del Garda", "Lago di Garda", "Brescia", "Verona", "Milano", "Lombardia", "Tutta Italia"],
        }}
      />

      {/* HERO */}
      <section className="relative min-h-[60vh] flex items-center justify-center px-6 md:px-12 font-heading font-light text-white" style={tanBgStyle}>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(140,123,107,0.10) 0%, rgba(247,241,231,0) 70%)",
          }}
        />
        <div className="relative z-10 max-w-4xl mx-auto text-center py-28">
          <motion.h1
            initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="font-heading text-[clamp(2.75rem,9vw,7rem)] font-light leading-[0.98] tracking-tight mb-6"
          >
            {t("contacts.title")}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="text-base md:text-lg lg:text-xl font-light leading-relaxed max-w-2xl mx-auto"
          >
            {t("contacts.subtitle")}
          </motion.p>
        </div>
      </section>

      {/* Site survey has its own request */}
      <section className="px-6 md:px-12">
        <Link
          to={`/${language}/sopralluogo`}
          className="group mx-auto flex max-w-7xl flex-col gap-4 border-b border-foreground/15 py-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground md:flex-row md:items-end md:justify-between md:py-14"
        >
          <div>
            <p className={eyebrow}><span aria-hidden className="h-px w-8 bg-kalea-tan" />{band.eyebrow}</p>
            <p className="font-heading text-[clamp(1.75rem,4vw,3.25rem)] font-light leading-[1.08]">{band.title}</p>
            <p className="mt-3 max-w-xl text-base font-light leading-relaxed text-foreground/70">{band.text}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 text-sm font-medium uppercase tracking-[0.16em]">
            {band.cta} <ArrowUpRight aria-hidden className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>

      {/* MAIN */}
      <section className="px-6 py-20 md:px-12 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-16 lg:grid-cols-[5fr_7fr] lg:gap-24">
          {/* INFO */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className={eyebrow}><span aria-hidden className="h-px w-8 bg-kalea-tan" />{t("contacts.infoTitle")}</p>
            <p className="max-w-md text-lg font-light leading-relaxed text-foreground/75">{t("contacts.infoText")}</p>

            <dl className="mt-10">
              <div className="border-t border-foreground/15 py-6">
                <dt className={fieldLabel}>{t("contacts.phoneLabel")}</dt>
                <dd className="mt-3">
                  <a href="tel:+393520351738" className="block font-heading text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-tight hover:text-foreground/70">+39 352 035 1738</a>
                  <a href="tel:+393394730218" className="block font-heading text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-tight hover:text-foreground/70">+39 339 473 0218</a>
                  <p className="mt-2 text-sm font-light text-foreground/60">{t("contacts.phoneHours")}</p>
                </dd>
              </div>
              <div className="border-t border-foreground/15 py-6">
                <dt className={fieldLabel}>{t("contacts.emailLabel")}</dt>
                <dd className="mt-3">
                  <a href="mailto:info@kalea.space" className="font-heading text-[clamp(1.5rem,2.6vw,2.25rem)] font-light leading-tight hover:text-foreground/70">info@kalea.space</a>
                </dd>
              </div>
              <div className="border-t border-foreground/15 py-6">
                <dt className={fieldLabel}>{t("contacts.locationLabel")}</dt>
                <dd className="mt-3 text-base font-light leading-relaxed text-foreground/80">
                  <p className="font-normal text-foreground">{t("footer.headquarters")}</p>
                  <p>Via Generale Bernasconi, 8A</p>
                  <p>25015 Desenzano del Garda (BS), Italy</p>
                  <p className="mt-3 text-sm text-foreground/60">P.IVA: 04797310986 · REA: BS - 642362</p>
                </dd>
              </div>
              <div className="border-y border-foreground/15 py-6">
                <dt className={fieldLabel}>{t("contacts.hoursTitle")}</dt>
                <dd className="mt-3 space-y-2 text-base font-light text-foreground/80">
                  <div className="flex justify-between gap-4"><span>{t("contacts.hoursWeekdays")}</span><span className="text-right text-foreground">8:00 - 12:00<br />13:30 - 18:00</span></div>
                  <div className="flex justify-between gap-4"><span>{t("contacts.hoursSaturday")}</span><span className="text-foreground">8:00 - 12:00</span></div>
                  <div className="flex justify-between gap-4"><span>{t("contacts.hoursSunday")}</span><span className="text-foreground">{t("contacts.hoursClosed")}</span></div>
                </dd>
              </div>
            </dl>
          </div>

          {/* FORM */}
          <div>
            <p className={eyebrow}><span aria-hidden className="h-px w-8 bg-kalea-tan" />{t("contacts.title")}</p>
            <h2 className="mb-12 font-heading text-[clamp(2rem,4.2vw,3.5rem)] font-light leading-[1.05]">{t("contacts.formTitle")}</h2>

            <form onSubmit={handleSubmit} className="space-y-9">
              <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
                <div>
                  <label htmlFor="nome" className={fieldLabel}>{t("contacts.firstName")} *</label>
                  <input id="nome" required maxLength={100} autoComplete="given-name" value={formData.nome} onChange={(e) => setFormData({ ...formData, nome: e.target.value })} className={fieldInput} />
                </div>
                <div>
                  <label htmlFor="cognome" className={fieldLabel}>{t("contacts.lastName")} *</label>
                  <input id="cognome" required maxLength={100} autoComplete="family-name" value={formData.cognome} onChange={(e) => setFormData({ ...formData, cognome: e.target.value })} className={fieldInput} />
                </div>
                <div>
                  <label htmlFor="email" className={fieldLabel}>{t("contacts.email")} *</label>
                  <input id="email" type="email" required maxLength={255} autoComplete="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={fieldInput} />
                </div>
                <div>
                  <label htmlFor="telefono" className={fieldLabel}>{t("contacts.phone")}</label>
                  <input id="telefono" type="tel" maxLength={50} autoComplete="tel" value={formData.telefono} onChange={(e) => setFormData({ ...formData, telefono: e.target.value })} className={fieldInput} />
                </div>
              </div>

              <div>
                <label htmlFor="tipoUtente" className={fieldLabel}>{t("contacts.userType")} *</label>
                <Select value={formData.tipoUtente} onValueChange={(value) => setFormData({ ...formData, tipoUtente: value })}>
                  <SelectTrigger id="tipoUtente" className="mt-2 h-auto rounded-none border-0 border-b border-foreground/25 bg-transparent px-0 py-3 text-base shadow-none focus:border-foreground focus:ring-0 focus:ring-offset-0">
                    <SelectValue placeholder={t("contacts.userTypePlaceholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="architetto">{t("contacts.userTypes.architect")}</SelectItem>
                    <SelectItem value="designer">{t("contacts.userTypes.designer")}</SelectItem>
                    <SelectItem value="geometra">{t("contacts.userTypes.geometra")}</SelectItem>
                    <SelectItem value="impresa">{t("contacts.userTypes.builder")}</SelectItem>
                    <SelectItem value="rivenditore">{t("contacts.userTypes.retailer")}</SelectItem>
                    <SelectItem value="privato">{t("contacts.userTypes.private")}</SelectItem>
                    <SelectItem value="altro">{t("contacts.userTypes.other")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <fieldset>
                <legend className={fieldLabel}>{t("contacts.interests")}</legend>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {interestKeys.map((key) => {
                    const label = t(`contacts.interestsList.${key}`);
                    const checked = formData.interessi.includes(label);
                    return (
                      <button
                        key={key} type="button" aria-pressed={checked} onClick={() => handleInterestToggle(label)}
                        className={`min-h-[44px] rounded-full border px-5 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${checked ? "border-foreground bg-foreground text-background" : "border-foreground/25 text-foreground hover:border-foreground"}`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label htmlFor="messaggio" className={fieldLabel}>{t("contacts.message")} *</label>
                <textarea id="messaggio" required rows={5} maxLength={5000} value={formData.messaggio} onChange={(e) => setFormData({ ...formData, messaggio: e.target.value })} placeholder={t("contacts.messagePlaceholder")} className={`${fieldInput} resize-y`} />
              </div>

              <div>
                <p className={fieldLabel}>{t("contacts.attachments")}</p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <label htmlFor="allegati" className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-foreground/25 px-5 text-sm transition-colors hover:border-foreground">
                    <Paperclip className="h-4 w-4" aria-hidden />
                    <span>{t("contacts.attachmentsAdd")}</span>
                  </label>
                  <input id="allegati" type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf" onChange={handleFilesChange} className="sr-only" />
                  <span className="text-xs text-foreground/55">{t("contacts.attachmentsHint")}</span>
                </div>
                {attachments.length > 0 && (
                  <ul className="mt-4">
                    {attachments.map((file, idx) => (
                      <li key={`${file.name}-${idx}`} className="flex items-center justify-between gap-3 border-t border-foreground/15 py-2.5 text-sm last:border-b">
                        <span className="truncate">{file.name} ({(file.size / (1024 * 1024)).toFixed(1)} MB)</span>
                        <button type="button" onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))} className="p-2 hover:text-destructive" aria-label={`Rimuovi ${file.name}`}>
                          <X className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-foreground/75">
                <input type="checkbox" checked={formData.privacy} onChange={(e) => setFormData({ ...formData, privacy: e.target.checked })} className="mt-1 h-4 w-4 shrink-0 accent-[hsl(var(--foreground))]" />
                <span>{t("contacts.privacy")} *</span>
              </label>

              <button
                type="submit" disabled={isSubmitting}
                className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-foreground px-8 py-4 text-sm font-medium uppercase tracking-[0.16em] text-background transition-colors hover:bg-foreground/90 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground sm:w-auto"
              >
                {isSubmitting ? "Invio in corso..." : t("contacts.submit")}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contatti;
