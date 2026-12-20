import { Link } from "@/lib/router-compat";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import SEOHead from "@/components/SEOHead";
import UsageBadges from "@/components/site/UsageBadges";
import { laminatiCollections } from "@/data/laminatiCollections";
import { laminatiCopy } from "@/i18n/pages/laminati";
import { PageHero, ManifestoText, HorizontalGallery, StickyStory, SpecSheet, MarqueeStrip, FinalCTA, MagneticButton } from "@/components/kit";
import heroLaminati from "@/assets/laminati/hero.webp";

const IndoorLaminati = () => {
  const { language } = useTranslation();
  const c = laminatiCopy(language);
  const storySlugs = ["k-uno", "syncro-parquet", "vision-oxid"];
  const tagline = (slug: string) => c.taglines[slug as keyof typeof c.taglines];

  return (
    <div className="bg-background">
      <SEOHead
        title={language === "it" ? "Laminati Tecnici | Pavimenti in Laminato | Kalēa®" : `${c.title} | Kalēa®`}
        description={language === "it" ? "Selezione esclusiva Kalēa® di laminati tecnici: maxi doghe, spina di pesce, tiles effetto pietra e acciaio. Sincroporo, Hydro, alta resistenza AC6 per residenziale e contract." : `${c.subtitle} ${c.collectionsText}`}
        keywords="laminati tecnici, pavimenti laminato, laminato spina pesce, laminato AC6, laminato hydro, pavimenti contract"
      />
      <PageHero
        title={c.title} titleSize="long" eyebrow={c.eyebrow} subtitle={c.subtitle}
        image={heroLaminati} imageAlt={c.heroAlt} nextId="manifesto"
        back={{ text: c.back, link: `/${language}/parquet` }}
        primary={{ text: c.discover, link: "#collezioni" }}
        secondary={{ text: c.contact, link: `/${language}/contatti` }}
      >
        <UsageBadges indoor tone="dark" />
      </PageHero>

      <ManifestoText id="manifesto" eyebrow={c.manifestoLabel} text={c.manifesto} as="h2" />

      <section id="collezioni" className="scroll-mt-20 bg-foreground py-20 text-kalea-cream md:py-32">
        <div className="mx-auto mb-12 grid max-w-7xl gap-6 px-6 md:mb-16 md:grid-cols-[1fr_2fr] md:px-12">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-kalea-tan md:text-xs">{c.collectionsLabel}</p>
            <p aria-hidden className="mt-5 font-heading text-8xl font-light leading-none text-kalea-tan/60 md:text-[10rem]">{String(laminatiCollections.length).padStart(2, "0")}</p>
          </div>
          <div className="md:pt-10">
            <h2 className="max-w-3xl font-heading text-[clamp(2rem,5vw,4rem)] font-light leading-[1.05] text-kalea-tan">{c.collectionsTitle}</h2>
            <p className="mt-6 max-w-xl text-base font-light leading-relaxed text-kalea-cream/80 md:text-lg">{c.collectionsText}</p>
          </div>
        </div>
        <HorizontalGallery label={c.gallery}>
          {laminatiCollections.map((col, i) => (
            <Link key={col.slug} to={`/${language}/laminati/${col.slug}`} draggable={false}
              className="group relative block aspect-[3/4] w-[78vw] shrink-0 snap-center overflow-hidden rounded-[24px] bg-kalea-cream/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kalea-tan sm:w-[46vw] lg:w-[30vw] xl:w-[26vw]">
              <img src={col.image} alt={col.name} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/10 to-transparent" />
              <span className="absolute left-5 top-5 text-sm tabular-nums text-kalea-cream/80">{String(i + 1).padStart(2, "0")}</span>
              <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
                <h3 className="whitespace-nowrap font-heading text-2xl font-light text-kalea-tan md:text-3xl">{col.name}</h3>
                <p className="mt-2 text-sm font-light text-kalea-cream/80">{tagline(col.slug)}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-kalea-cream">{c.open}<ArrowUpRight size={14} aria-hidden /></span>
              </div>
            </Link>
          ))}
        </HorizontalGallery>
      </section>

      <StickyStory eyebrow={c.storyLabel} title={c.storyTitle} steps={c.steps.map((step, i) => ({
        ...step, image: laminatiCollections.find((col) => col.slug === storySlugs[i])!.image
      }))} />

      <SpecSheet eyebrow={c.sheetLabel} title={c.sheetTitle} note={c.sheetNote}
        columns={[c.columns[0]!, c.columns[1]!]}
        rows={laminatiCollections.map((col) => ({
          label: col.name,
          values: col.formats.map((format) => format.replace("Spessore", c.thickness)),
          to: <Link to={`/${language}/laminati/${col.slug}`} className="whitespace-nowrap underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-kalea-tan">{col.name}</Link>
        }))}>
        <MagneticButton to={`/${language}/contatti`} tone="dark">{c.contact}</MagneticButton>
      </SpecSheet>
      <MarqueeStrip items={laminatiCollections.map((col) => col.name)} />
      <FinalCTA title={c.ctaTitle} text={c.ctaText}
        primary={{ text: c.contact, link: `/${language}/contatti` }}
        secondary={{ text: c.visualizer, link: `/${language}/visualizzatore` }} />
    </div>
  );
};

export default IndoorLaminati;
