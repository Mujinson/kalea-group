import { useParams, Link, Navigate } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/useTranslation";
import SEOHead from "@/components/SEOHead";
import { PageHero, ManifestoText, ImageReveal, SpecSheet, HorizontalGallery, FinalCTA, MagneticButton } from "@/components/kit";
import { parquetCopy, parquetTagline } from "@/i18n/pages/parquet";
import CollectionColorsSection from "@/components/CollectionColorsSection";
import TechSpecBar from "@/components/TechSpecBar";
import { effettoFromFiniture, spessoreFromFormats, formatiFromFormats } from "@/lib/effetto";
import {
  getParquetCollection,
  parquetCollections,
} from "@/data/parquetCollections";

const ParquetCollectionDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useTranslation();
  const collection = slug ? getParquetCollection(slug) : undefined;

  if (!collection) {
    return <Navigate to={`/${language}/parquet`} replace />;
  }

  const others = parquetCollections.filter((o) => o.slug !== collection.slug);
  const c = parquetCopy(language);
  const tagline = parquetTagline(language, collection.slug, collection.tagline);

  return (
    <div className="bg-background">
      <SEOHead
        title={`Parquet ${collection.name} | Kalēa®`}
        description={collection.description}
        keywords={`parquet ${collection.name}, ${collection.tagline}, parquet rovere, pavimenti in legno`}
        structuredData={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `Parquet ${collection.name}`,
          description: collection.description,
          image: new URL(collection.image, "https://www.kalea.space").href,
          about: { "@type": "Thing", name: "Parquet" },
          publisher: { "@type": "Organization", name: "Kalēa®" },
        }}
      />

      <PageHero
        eyebrow={c.detail.eyebrow} title={collection.name} subtitle={tagline}
        image={collection.image} imageAlt={`Parquet ${collection.name}`} nextId="colori"
        back={{ text: c.detail.back, link: `/${language}/parquet` }}
        primary={{ text: c.detail.tryIt, link: `/${language}/visualizzatore?prodotto=parquet-${collection.slug}` }}
        secondary={{ text: c.detail.info, link: `/${language}/contatti` }}
      />

      {collection.effectStoryTitle && <ManifestoText text={collection.effectStoryTitle} eyebrow={c.detail.identity} as="h2" />}

      <div id="colori" className="scroll-mt-20" />
      <CollectionColorsSection slug={collection.slug} collectionName={collection.name} />

      <TechSpecBar
        title={collection.name}
        subtitle={tagline}
        specs={[
          { label: "Spessore", value: spessoreFromFormats(collection.formats, "14 mm") },
          { label: "Effetto", value: effettoFromFiniture(collection.finishes, collection.name, "Legno") },
          { label: "Formato", value: formatiFromFormats(collection.formats) },
        ]}
        applications={collection.caratteristiche ?? collection.applicazioni ?? []}
        effectStory={collection.effectStory}
        effectStoryTitle={collection.effectStoryTitle}
      />

      {/* Identity: description beside a close-up of the grain. */}
      <section className="bg-background px-6 py-20 md:px-12 md:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <ImageReveal src={collection.image} alt={c.detail.grainAlt} zoom={[2, 1.6]} position="50% 80%" className="aspect-[4/5] w-full rounded-[28px]" />
          <div>
            <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs">
              <span aria-hidden className="h-px w-8 bg-kalea-tan" />{c.detail.identity}
            </p>
            <p className="font-heading text-2xl font-light leading-snug text-foreground md:text-4xl">{collection.description}</p>
          </div>
        </div>
      </section>

      <SpecSheet
        eyebrow={c.detail.sheetEyebrow} title={c.detail.sheetTitle}
        rows={[
          { label: c.detail.formats, values: collection.formats },
          { label: c.detail.finishes, values: collection.finishes },
          ...(collection.applicazioni?.length ? [{ label: c.detail.uses, values: collection.applicazioni }] : []),
        ]}
      >
        <MagneticButton to={`/${language}/contatti`} tone="dark">{c.detail.info}</MagneticButton>
      </SpecSheet>

      <section className="bg-foreground py-20 text-kalea-cream md:py-28">
        <h2 className="mx-auto mb-10 max-w-7xl px-6 font-heading text-[clamp(2rem,4.5vw,3.5rem)] font-light text-kalea-tan md:px-12">{c.detail.others}</h2>
        <HorizontalGallery label={c.detail.othersLabel}>
          {others.map((o) => (
            <Link
              key={o.slug} to={`/${language}/parquet/${o.slug}`} draggable={false}
              className="group relative block aspect-[3/4] w-[62vw] shrink-0 snap-center overflow-hidden rounded-[24px] bg-kalea-cream/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kalea-tan sm:w-[38vw] lg:w-[22vw]"
            >
              <img src={o.image} alt={`Parquet ${o.name}`} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="whitespace-nowrap font-heading text-2xl font-light text-kalea-tan">{o.name}</h3>
                <p className="mt-1 text-sm font-light text-kalea-cream/80">{parquetTagline(language, o.slug, o.tagline)}</p>
              </div>
            </Link>
          ))}
        </HorizontalGallery>
      </section>

      <FinalCTA
        image={collection.image} title={c.detail.ctaTitle} text={c.detail.ctaText}
        primary={{ text: c.detail.info, link: `/${language}/contatti` }}
        secondary={{ text: c.detail.tryIt, link: `/${language}/visualizzatore?prodotto=parquet-${collection.slug}` }}
      />
    </div>
  );
};

export default ParquetCollectionDetail;
