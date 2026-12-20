import { ArrowUpRight } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { PageHero } from "@/components/kit";
import SEOHead from "@/components/SEOHead";
import SopralluogoForm from "@/components/site/SopralluogoForm";
import { sopralluogoCopy } from "@/i18n/pages/sopralluogo";
import { useTranslation } from "@/i18n/useTranslation";
import heroImg from "@/assets/bg-application-residential.jpg";

/** Dedicated site-survey request page: every "request a site visit" button of the site leads here. */
const RichiediSopralluogo = () => {
  const { language } = useTranslation();
  const c = sopralluogoCopy[language];

  return (
    <div>
      <SEOHead
        title={c.seoTitle} description={c.seoDescription}
        structuredData={{
          "@context": "https://schema.org", "@type": "FAQPage",
          mainEntity: c.faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />

      <PageHero
        eyebrow={c.hero.eyebrow} title={c.hero.title} subtitle={c.hero.subtitle} titleSize="long"
        image={heroImg} imageAlt={c.hero.alt}
        primary={{ text: c.hero.primary, link: "#richiesta" }}
        secondary={{ text: c.hero.secondary, link: "tel:+393520351738" }}
        nextId="richiesta"
      />

      <section id="richiesta" className="scroll-mt-20 bg-background px-6 py-20 text-foreground md:px-12 md:py-32">
        <div className="mx-auto grid max-w-7xl gap-16 lg:grid-cols-[5fr_7fr] lg:gap-24">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs">
              <span aria-hidden className="h-px w-8 bg-kalea-tan" />{c.intro.eyebrow}
            </p>
            <h2 className="font-heading text-[clamp(2rem,4.2vw,3.5rem)] font-light leading-[1.05]">{c.intro.title}</h2>
            <ol className="mt-10 list-none">
              {c.intro.steps.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[3rem_1fr] gap-x-4 border-t border-foreground/15 py-6 last:border-b">
                  <span aria-hidden className="font-heading text-sm tabular-nums text-foreground/45">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-heading text-xl font-light">{s.title}</h3>
                    <p className="mt-2 text-sm font-light leading-relaxed text-foreground/70">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-10">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-foreground/60">{c.intro.call}</p>
              <a href="tel:+393520351738" className="mt-3 block font-heading text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-tight hover:text-foreground/70">+39 352 035 1738</a>
              <a href="tel:+393394730218" className="block font-heading text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-tight hover:text-foreground/70">+39 339 473 0218</a>
              <p className="mt-3 text-sm font-light text-foreground/60">{c.intro.hours}</p>
            </div>
          </div>

          <div>
            <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs">
              <span aria-hidden className="h-px w-8 bg-kalea-tan" />{c.form.eyebrow}
            </p>
            <h2 className="mb-12 font-heading text-[clamp(2rem,4.2vw,3.5rem)] font-light leading-[1.05]">{c.form.title}</h2>
            <SopralluogoForm />
          </div>
        </div>
      </section>

      <section className="bg-background px-6 pb-20 text-foreground md:px-12 md:pb-32">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_2fr] lg:gap-20">
          <h2 className="font-heading text-[clamp(2rem,4.2vw,3.5rem)] font-light leading-[1.05]">{c.faq.title}</h2>
          <dl>
            {c.faq.items.map((f) => (
              <div key={f.q} className="border-t border-foreground/15 py-7 last:border-b">
                <dt className="font-heading text-xl font-light leading-snug md:text-2xl">{f.q}</dt>
                <dd className="mt-3 max-w-2xl text-base font-light leading-relaxed text-foreground/70">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-foreground px-6 py-16 md:px-12 md:py-24">
        <Link
          to={`/${language}/contatti`}
          className="group mx-auto flex max-w-7xl flex-col gap-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-kalea-tan md:flex-row md:items-end md:justify-between"
        >
          <div>
            <h2 className="font-heading text-[clamp(1.75rem,4vw,3.25rem)] font-light leading-[1.08] text-kalea-tan">{c.info.title}</h2>
            <p className="mt-4 max-w-xl text-base font-light leading-relaxed text-kalea-cream/80">{c.info.text}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 text-sm font-medium uppercase tracking-[0.16em] text-kalea-cream">
            {c.info.cta} <ArrowUpRight aria-hidden className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>
    </div>
  );
};

export default RichiediSopralluogo;
