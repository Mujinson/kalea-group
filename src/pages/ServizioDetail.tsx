import { Link, Navigate, useParams } from "@/lib/router-compat";
import { ArrowUpRight } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import SEOHead from "@/components/SEOHead";
import UsageBadges from "@/components/site/UsageBadges";
import { FinalCTA, ImageReveal, MagneticButton, ManifestoText, StickyStory } from "@/components/kit";
import { useTranslation } from "@/i18n/useTranslation";
import { sopralluogoCopy } from "@/i18n/pages/sopralluogo";
import { getServizioBySlug, serviziPages, type Lang } from "@/data/serviziPages";

const eyebrowClass = "mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs";

const ServizioDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useTranslation();
  const lang = (language || "it") as Lang;
  const servizio = getServizioBySlug(slug);

  if (!servizio) return <Navigate to={`/${lang}/indoor`} replace />;

  const c = servizio.content[lang] ?? servizio.content.it;
  const k = sopralluogoCopy[lang].service;
  const others = serviziPages.filter((s) => s.slug !== servizio.slug);
  const pictures = [...servizio.gallery, servizio.hero];
  const survey = { text: k.survey, link: `/${lang}/sopralluogo` };
  const info = { text: k.info, link: `/${lang}/contatti` };

  return (
    <div>
      <SEOHead title={c.seoTitle} description={c.seoDescription} />

      <HeroSection title={c.title} subtitle={c.subtitle} backgroundImage={servizio.hero} ctaPrimary={survey} ctaSecondary={info} />

      <ManifestoText eyebrow={c.eyebrow} text={c.closing} />

      <section className="bg-background px-6 pb-20 text-foreground md:px-12 md:pb-32">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-24">
          <ImageReveal src={servizio.gallery[0]!} alt={c.title} className="aspect-[4/5] rounded-[28px]" />
          <div>
            <p className="text-xl font-light leading-relaxed text-foreground/80 md:text-2xl md:leading-relaxed">{c.intro}</p>
            <div className="mt-10"><UsageBadges indoor /></div>
          </div>
        </div>
      </section>

      <StickyStory
        eyebrow={k.method} title={c.stepsTitle}
        steps={c.steps.map((s, i) => ({ title: s.title, text: s.text, image: pictures[i % pictures.length]!, alt: `${c.title} — ${s.title}` }))}
      />

      <section className="bg-background px-6 py-20 text-foreground md:px-12 md:py-32">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_2fr] lg:gap-20">
          <div>
            <p className={eyebrowClass}><span aria-hidden className="h-px w-8 bg-kalea-tan" />{c.eyebrow}</p>
            <h2 className="font-heading text-[clamp(2rem,4.2vw,3.5rem)] font-light leading-[1.05]">{c.bulletsTitle}</h2>
            <div className="mt-8"><MagneticButton to={survey.link} tone="dark">{survey.text}</MagneticButton></div>
          </div>
          <ol className="list-none">
            {c.bullets.map((b, i) => (
              <li key={b} className="grid grid-cols-[3rem_1fr] items-baseline gap-x-4 border-t border-foreground/15 py-6 last:border-b md:py-7">
                <span aria-hidden className="font-heading text-sm tabular-nums text-foreground/45">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-heading text-xl font-light leading-snug md:text-2xl">{b}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-background px-6 pb-20 text-foreground md:px-12 md:pb-32">
        <div className="mx-auto max-w-7xl">
          <p className={eyebrowClass}><span aria-hidden className="h-px w-8 bg-kalea-tan" />{k.others}</p>
          <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-10">
            {others.map((s) => {
              const oc = s.content[lang] ?? s.content.it;
              return (
                <Link
                  key={s.slug} to={`/${lang}/servizi/${s.slug}`}
                  className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-foreground"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-foreground/5">
                    <img src={s.hero} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105" />
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-6">
                    <h3 className="font-heading text-2xl font-light leading-tight md:text-3xl">{oc.title}</h3>
                    <ArrowUpRight aria-hidden className="mt-1 h-6 w-6 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.2} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <FinalCTA eyebrow={k.ctaEyebrow} title={k.ctaTitle} text={k.ctaText} image={servizio.gallery[1] ?? servizio.hero} primary={survey} secondary={info} />
    </div>
  );
};

export default ServizioDetail;
