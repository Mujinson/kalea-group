import { useParams, Navigate, Link } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/useTranslation";
import SEOHead from "@/components/SEOHead";
import TechSpecBar from "@/components/TechSpecBar";
import CollectionColorsSection from "@/components/CollectionColorsSection";
import { PageHero, ManifestoText, ImageReveal, SpecSheet, HorizontalGallery, FinalCTA, MagneticButton } from "@/components/kit";
import { getLaminatoCollection, laminatiCollections } from "@/data/laminatiCollections";
import { laminatiCopy } from "@/i18n/pages/laminati";
import { laminatoDetailCopy, laminatoText } from "@/i18n/pages/laminatiCollections";
import { effettoFromFiniture, spessoreFromFormats, formatiFromFormats } from "@/lib/effetto";

const LaminatoCollectionDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useTranslation();
  const collection = slug ? getLaminatoCollection(slug) : undefined;

  if (!collection) return <Navigate to={`/${language}/indoor/laminati`} replace />;

  const c = laminatoDetailCopy(language);
  const hub = laminatiCopy(language);
  const text = laminatoText(language, collection);
  const tagline = (s: string) => hub.taglines[s as keyof typeof hub.taglines];
  const effect = effettoFromFiniture(collection.finishes, collection.name, "Legno");
  const effectLabel = c.effects[effect as keyof typeof c.effects] ?? effect;
  const formats = collection.formats.map((f) => f.replace("Spessore", c.thickness));
  const others = laminatiCollections.filter((o) => o.slug !== collection.slug);
  const visualizer = `/${language}/visualizzatore?prodotto=laminati-${collection.slug}`;

  return (
    <div className="bg-background">
      <SEOHead
        title={`${collection.name} | ${c.seoGroup} | Kalēa®`}
        description={text.description.slice(0, 155)}
      />

      <PageHero
        eyebrow={c.eyebrow} title={collection.name} titleSize="long" subtitle={tagline(collection.slug) ?? collection.tagline}
        image={collection.image} imageAlt={`${c.heroAlt} ${collection.name}`} nextId="identita"
        back={{ text: c.back, link: `/${language}/indoor/laminati` }}
        primary={{ text: c.tryIt, link: visualizer }}
        secondary={{ text: c.info, link: `/${language}/contatti` }}
      />

      {text.storyTitle && <ManifestoText id="identita" text={text.storyTitle} eyebrow={c.identity} as="h2" />}

      {/* Three traits set as a numbered list beside a close-up of the surface. */}
      <section className="bg-foreground px-6 py-20 text-kalea-cream md:px-12 md:py-32">
        <div className="mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-[5fr_6fr] lg:gap-20">
          <ImageReveal src={collection.image} alt={c.surfaceAlt} zoom={[2, 1.6]} position="50% 85%" className="aspect-[4/5] w-full rounded-[28px] lg:sticky lg:top-28" />
          <div>
            <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-kalea-tan md:text-xs">
              <span aria-hidden className="h-px w-8 bg-kalea-tan" />{c.traitsLabel}
            </p>
            <h2 className="font-heading text-[clamp(2rem,4.5vw,3.5rem)] font-light leading-[1.05] text-kalea-tan">{c.traitsTitle}</h2>
            <p className="mt-8 max-w-xl text-base font-light leading-relaxed text-kalea-cream/80 md:text-lg">{text.description}</p>
            <ol className="mt-12">
              {text.traits.map((trait, i) => (
                <li key={trait.label} className="grid grid-cols-[auto_1fr] gap-x-6 border-t border-kalea-cream/20 py-7 last:border-b">
                  <span aria-hidden className="font-heading text-sm tabular-nums text-kalea-tan">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-heading text-xl font-light text-kalea-tan md:text-2xl">{trait.label}</h3>
                    <p className="mt-3 text-sm font-light leading-relaxed text-kalea-cream/80 md:text-base">{trait.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <CollectionColorsSection slug={collection.slug} collectionName={collection.name} title={`${c.colorsTitle} ${collection.name}`} subtitle={c.colorsText} />

      <TechSpecBar
        title={collection.name}
        subtitle={tagline(collection.slug) ?? collection.tagline}
        specs={[
          { label: c.thickness, value: spessoreFromFormats(collection.formats, "Laminato") },
          { label: c.effect, value: effectLabel },
          { label: c.format, value: formatiFromFormats(collection.formats) },
        ]}
        applications={text.traits.length ? text.traits : text.uses}
        effectStory={text.story}
        effectStoryTitle={text.storyTitle}
      />

      <SpecSheet
        eyebrow={c.sheetEyebrow} title={c.sheetTitle}
        rows={[
          { label: c.formats, values: formats },
          { label: c.effect, values: [effectLabel] },
          { label: c.uses, values: text.uses },
        ]}
      >
        <MagneticButton to={`/${language}/contatti`} tone="dark">{c.info}</MagneticButton>
      </SpecSheet>

      <section className="bg-foreground py-20 text-kalea-cream md:py-28">
        <h2 className="mx-auto mb-10 max-w-7xl px-6 font-heading text-[clamp(2rem,4.5vw,3.5rem)] font-light text-kalea-tan md:px-12">{c.others}</h2>
        <HorizontalGallery label={c.othersLabel}>
          {others.map((o) => (
            <Link
              key={o.slug} to={`/${language}/laminati/${o.slug}`} draggable={false}
              className="group relative block aspect-[3/4] w-[62vw] shrink-0 snap-center overflow-hidden rounded-[24px] bg-kalea-cream/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kalea-tan sm:w-[38vw] lg:w-[22vw]"
            >
              <img src={o.image} alt={o.name} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="whitespace-nowrap font-heading text-2xl font-light text-kalea-tan">{o.name}</h3>
                <p className="mt-1 text-sm font-light text-kalea-cream/80">{tagline(o.slug) ?? o.tagline}</p>
              </div>
            </Link>
          ))}
        </HorizontalGallery>
      </section>

      <FinalCTA
        image={collection.image} title={c.ctaTitle} text={c.ctaText}
        primary={{ text: c.info, link: `/${language}/contatti` }}
        secondary={{ text: c.tryIt, link: visualizer }}
      />
    </div>
  );
};

export default LaminatoCollectionDetail;
