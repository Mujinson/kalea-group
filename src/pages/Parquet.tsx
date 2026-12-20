import { Link } from "@/lib/router-compat";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import SEOHead from "@/components/SEOHead";
import UsageBadges from "@/components/site/UsageBadges";
import { parquetCollections } from "@/data/parquetCollections";
import { parquetCopy, parquetTagline } from "@/i18n/pages/parquet";
import { PageHero, ManifestoText, StatsCounter, HorizontalGallery, StickyStory, ImageReveal, SpecSheet, MarqueeStrip, FinalCTA, MagneticButton } from "@/components/kit";

const bySlug = (slug: string) => parquetCollections.find((c) => c.slug === slug)!.image;

const Parquet = () => {
  const { language } = useTranslation();
  const c = parquetCopy(language);
  const storyImages = [bySlug("signature"), bySlug("sense"), bySlug("star"), bySlug("dream")];

  return (
    <div className="bg-background">
      <SEOHead
        title="Parquet | Collezioni in Rovere e Legni Pregiati | Kalēa®"
        description="Scopri le collezioni di parquet Kalēa®: rovere e legni pregiati, plance, spine e finiture artigianali per ambienti dal carattere autentico."
        keywords="parquet, parquet rovere, pavimenti in legno, plancia, spina italiana, spina ungherese, parquet luxury"
      />

      <PageHero
        eyebrow={c.hero.eyebrow} title={c.hero.title} subtitle={c.hero.subtitle}
        image={bySlug("palladio")} imageAlt={c.hero.alt} nextId="manifesto"
        primary={{ text: c.hero.primary, link: "#collezioni" }}
        secondary={{ text: c.hero.secondary, link: `/${language}/sopralluogo` }}
      >
        <UsageBadges indoor tone="dark" />
      </PageHero>

      <ManifestoText id="manifesto" eyebrow={c.manifesto.eyebrow} text={c.manifesto.text} as="h2" />

      {/* Figures taken from the collection data, not invented. */}
      <StatsCounter stats={[
        { value: parquetCollections.length, label: c.stats.collections },
        { value: 3, label: c.stats.layers },
        { value: 14, suffix: "mm", label: c.stats.thickness },
        { value: 4, suffix: "mm", label: c.stats.wear },
      ]} />

      {/* Collections: draggable strip of large pictures, then a printed-style index. */}
      <section id="collezioni" className="scroll-mt-20 bg-foreground py-20 text-kalea-cream md:py-32">
        <div className="mx-auto mb-12 max-w-7xl px-6 md:mb-16 md:px-12">
          <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-kalea-tan md:text-xs">
            <span aria-hidden className="h-px w-8 bg-kalea-tan" />{c.collections.eyebrow}
          </p>
          <h2 className="max-w-3xl font-heading text-[clamp(2rem,5vw,4rem)] font-light leading-[1.05] text-kalea-tan">{c.collections.title}</h2>
          <p className="mt-5 max-w-md text-base font-light text-kalea-cream/75 md:text-lg">{c.collections.text}</p>
        </div>

        <HorizontalGallery label={c.collections.galleryLabel}>
          {parquetCollections.map((col, i) => (
            <Link
              key={col.slug} to={`/${language}/parquet/${col.slug}`} draggable={false}
              className="group relative block aspect-[3/4] w-[78vw] shrink-0 snap-center overflow-hidden rounded-[24px] bg-kalea-cream/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kalea-tan sm:w-[46vw] lg:w-[30vw] xl:w-[26vw]"
            >
              <img src={col.image} alt={`Parquet ${col.name}`} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/10 to-transparent" />
              <span className="absolute left-5 top-5 font-heading text-sm tabular-nums text-kalea-cream/80">{String(i + 1).padStart(2, "0")}</span>
              <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
                <h3 className="whitespace-nowrap font-heading text-3xl font-light text-kalea-tan md:text-4xl">{col.name}</h3>
                <p className="mt-1 text-sm font-light text-kalea-cream/80">{parquetTagline(language, col.slug, col.tagline)}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-kalea-cream">
                  {c.collections.discover}<ArrowUpRight size={14} aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </HorizontalGallery>

        <nav aria-label={c.collections.index} className="mx-auto mt-16 max-w-7xl px-6 md:mt-24 md:px-12">
          <ul className="grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
            {parquetCollections.map((col, i) => (
              <li key={col.slug} className="border-t border-kalea-cream/15">
                <Link to={`/${language}/parquet/${col.slug}`} className="group flex min-h-[56px] items-baseline gap-4 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-kalea-tan">
                  <span className="w-6 shrink-0 text-xs tabular-nums text-kalea-cream/50">{String(i + 1).padStart(2, "0")}</span>
                  <span className="whitespace-nowrap font-heading text-xl font-light transition-colors group-hover:text-kalea-tan">{col.name}</span>
                  <ArrowUpRight size={15} aria-hidden className="ml-auto shrink-0 self-center text-kalea-cream/40 transition group-hover:text-kalea-tan" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <StickyStory
        eyebrow={c.story.eyebrow} title={c.story.title}
        steps={c.story.steps.map((s, i) => ({ ...s, image: storyImages[i]!, alt: c.story.alts[i]! }))}
      />

      {/* Material close-up: the same photograph, zoomed into the grain. */}
      <section className="bg-background px-6 py-20 md:px-12 md:py-32">
        <figure className="mx-auto max-w-7xl">
          <ImageReveal src={bySlug("villa")} alt={c.grain.alt} zoom={[1.7, 1.35]} position="80% 80%" className="aspect-[4/5] w-full rounded-[28px] sm:aspect-[16/9]" />
          <figcaption className="mt-6 max-w-xl font-heading text-xl font-light leading-snug text-foreground md:text-3xl">{c.grain.caption}</figcaption>
        </figure>
      </section>

      <SpecSheet
        eyebrow={c.specs.eyebrow} title={c.specs.title} note={c.specs.note} columns={c.specs.columns}
        rows={parquetCollections.map((col) => ({
          label: col.name, values: col.formats,
          to: <Link to={`/${language}/parquet/${col.slug}`} className="whitespace-nowrap underline-offset-4 hover:text-kalea-tan hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-kalea-tan">{col.name}</Link>,
        }))}
      >
        <MagneticButton to={`/${language}/contatti`} tone="dark">{c.specs.cta}</MagneticButton>
      </SpecSheet>

      <section className="border-t border-foreground/10 bg-background px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs">{c.laminates.eyebrow}</p>
            <h2 className="font-heading text-3xl font-light md:text-5xl">{c.laminates.title}</h2>
            <p className="mt-4 font-light text-foreground/75 md:text-lg">{c.laminates.text}</p>
          </div>
          <MagneticButton to={`/${language}/indoor/laminati`} tone="outline">{c.laminates.cta}</MagneticButton>
        </div>
      </section>

      <MarqueeStrip items={parquetCollections.map((col) => col.name)} />

      <FinalCTA
        eyebrow={c.cta.eyebrow} title={c.cta.title} text={c.cta.text}
        primary={{ text: c.cta.primary, link: `/${language}/sopralluogo` }}
        secondary={{ text: c.cta.secondary, link: `/${language}/visualizzatore` }}
      />
    </div>
  );
};

export default Parquet;
