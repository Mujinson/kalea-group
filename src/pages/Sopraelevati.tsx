import { useTranslation } from "@/i18n/useTranslation";
import SEOHead from "@/components/SEOHead";
import UsageBadges from "@/components/site/UsageBadges";
import CollectionColorsSection from "@/components/CollectionColorsSection";
import { sopraelevatiCopy } from "@/i18n/pages/sopraelevati";
import { PageHero, ManifestoText, StatsCounter, ImageReveal, PhotoPlaceholder, SpecSheet, FinalCTA, MagneticButton } from "@/components/kit";
import hero from "@/assets/sopraelevati/hero.webp";
import access from "@/assets/sopraelevati/access-floor.webp";
// Provisional generated picture: replace with a real photo of the Tech system when Gabriel provides it.
import techAsset from "@/assets/sopraelevati-tech-esterno-provvisoria.webp.asset.json";

const Sopraelevati = () => {
  const { language } = useTranslation();
  const c = sopraelevatiCopy(language);
  const systems = [
    { slug: "access", name: "Access", indoor: true, outdoor: false, image: access as string | null, ...c.systems.access },
    // No real photograph of the outdoor system yet: a neutral slot instead of an unrelated picture.
    { slug: "tech", name: "Tech", indoor: false, outdoor: true, image: techAsset.url as string | null, ...c.systems.tech },
  ];

  return (
    <div className="bg-background">
      <SEOHead
        title="Sopraelevati | Pavimenti modulari tecnici | Kalēa®"
        description="Selezione esclusiva Kalēa® di pavimenti sopraelevati: Access per interni e Tech per esterni. Sistemi modulari ispezionabili per uffici, data center, terrazze e roof garden."
        keywords="pavimenti sopraelevati, raised floor, access floor, pavimento tecnico, sopraelevato esterno, gres 20mm"
      />

      <PageHero
        eyebrow={c.hero.eyebrow} title={c.hero.title} subtitle={c.hero.subtitle} titleSize="long"
        image={hero} imageAlt={c.hero.alt} nextId="manifesto"
        primary={{ text: c.hero.primary, link: "#sistemi" }}
        secondary={{ text: c.hero.secondary, link: `/${language}/sopralluogo` }}
      >
        <UsageBadges indoor outdoor tone="dark" />
      </PageHero>

      <ManifestoText id="manifesto" eyebrow={c.manifesto.eyebrow} text={c.manifesto.text} as="h2" />

      {/* Figures taken from the two systems' data, not invented. */}
      <StatsCounter tone="dark" stats={[
        { value: systems.length, label: c.stats.systems },
        { value: 600, suffix: "mm", label: c.stats.module },
        { value: 20, suffix: "mm", label: c.stats.slab },
      ]} />

      {/* The two systems as alternating editorial spreads. */}
      <section id="sistemi" className="scroll-mt-20 bg-background px-6 py-20 md:px-12 md:py-32">
        <div className="mx-auto max-w-7xl">
          <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs">
            <span aria-hidden className="h-px w-8 bg-kalea-tan" />{c.systems.eyebrow}
          </p>
          <h2 className="max-w-3xl font-heading text-[clamp(2rem,5vw,4rem)] font-light leading-[1.05]">{c.systems.title}</h2>

          {systems.map((s, i) => (
            <article key={s.slug} className="mt-16 grid items-center gap-8 md:mt-28 lg:grid-cols-12 lg:gap-16">
              <div className={`lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}>
                {s.image
                  ? <ImageReveal src={s.image} alt={s.alt} className="aspect-[4/3] w-full rounded-[28px]" />
                  : <PhotoPlaceholder subject={s.alt} className="aspect-[4/3] w-full rounded-[28px]" />}
              </div>
              <div className="lg:col-span-5">
                <p className="text-xs tabular-nums text-foreground/50">{String(i + 1).padStart(2, "0")} / {String(systems.length).padStart(2, "0")}</p>
                <h3 className="mt-3 whitespace-nowrap font-heading text-[clamp(3rem,7vw,5.5rem)] font-light leading-none">{s.name}</h3>
                <p className="mt-3 text-sm uppercase tracking-[0.2em] text-foreground/60">{s.tagline}</p>
                <div className="mt-5"><UsageBadges indoor={s.indoor} outdoor={s.outdoor} showLabel={false} /></div>
                <p className="mt-6 text-base font-light leading-relaxed text-foreground/75 md:text-lg">{s.description}</p>
                <dl className="mt-8">
                  {[[c.systems.formats, s.formati], [c.systems.finishes, s.finiture], [c.systems.uses, s.applicazioni]].map(([label, items]) => (
                    <div key={label as string} className="grid grid-cols-[7.5rem_1fr] gap-4 border-t border-foreground/15 py-4">
                      <dt className="text-[11px] uppercase tracking-[0.2em] text-foreground/55">{label}</dt>
                      <dd className="text-sm font-light md:text-base">{(items as string[]).join(" · ")}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How it works: three numbered moves, typography only. */}
      <section className="bg-foreground px-6 py-20 text-kalea-cream md:px-12 md:py-32">
        <div className="mx-auto max-w-7xl">
          <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-kalea-tan md:text-xs">
            <span aria-hidden className="h-px w-8 bg-kalea-tan" />{c.how.eyebrow}
          </p>
          <h2 className="max-w-3xl font-heading text-[clamp(2rem,5vw,4rem)] font-light leading-[1.05] text-kalea-tan">{c.how.title}</h2>
          <ol className="mt-14 grid gap-12 md:mt-24 md:grid-cols-3 md:gap-10">
            {c.how.steps.map((s, i) => (
              <li key={s.title} className="border-t border-kalea-cream/20 pt-6">
                <p aria-hidden className="font-heading text-[clamp(3.5rem,7vw,6rem)] font-light leading-none text-kalea-tan">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-6 font-heading text-2xl font-light text-kalea-tan md:text-3xl">{s.title}</h3>
                <p className="mt-4 max-w-sm font-light leading-relaxed text-kalea-cream/80">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {systems.map((s) => (
        <CollectionColorsSection key={`colors-${s.slug}`} slug={s.slug} collectionName={s.name} className="border-t border-foreground/10 bg-background px-6 py-16 md:px-12 md:py-20" />
      ))}

      <SpecSheet eyebrow={c.specs.eyebrow} title={c.specs.title} note={c.specs.note} rows={c.specs.rows}>
        <MagneticButton to={`/${language}/contatti`} tone="dark">{c.specs.cta}</MagneticButton>
      </SpecSheet>

      <FinalCTA
        eyebrow={c.cta.eyebrow} title={c.cta.title} text={c.cta.text} image={hero} imageAlt={c.cta.alt}
        primary={{ text: c.cta.primary, link: `/${language}/sopralluogo` }}
        secondary={{ text: c.cta.secondary, link: `/${language}/externo` }}
      />
    </div>
  );
};

export default Sopraelevati;
