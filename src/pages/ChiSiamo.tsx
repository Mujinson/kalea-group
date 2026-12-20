import { Link } from "@/lib/router-compat";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import SEOHead from "@/components/SEOHead";
import { PageHero, ManifestoText, ImageReveal, StatsCounter, HorizontalGallery, StickyStory, FinalCTA } from "@/components/kit";
import { chiSiamoCopy } from "@/i18n/pages/chiSiamo";
import { surfaceCards } from "@/components/IndoorOutdoorSection";
import { parquetCollections } from "@/data/parquetCollections";
import { laminatiCollections } from "@/data/laminatiCollections";
import heroChiSiamo from "@/assets/hero-chi-siamo.webp";
import cardQuality from "@/assets/card-quality.webp";
import cardArchitects from "@/assets/card-architects.webp";
import cardDesigners from "@/assets/card-designers.webp";
import cardBuilders from "@/assets/card-builders.webp";
import cardRetailers from "@/assets/card-retailers.webp";

const ChiSiamo = () => {
  const { t, language } = useTranslation();
  const c = chiSiamoCopy(language);
  const surfaces = surfaceCards(language);
  const s = (key: string) => t(key) as string;

  const values = ["innovation", "design", "collaboration", "quality"].map((k) => ({
    title: s(`aboutUs.values.${k}.title`), description: s(`aboutUs.values.${k}.description`),
  }));
  const customers = [
    { key: "architects", image: cardArchitects }, { key: "designers", image: cardDesigners },
    { key: "builders", image: cardBuilders }, { key: "retailers", image: cardRetailers },
  ].map(({ key, image }) => ({
    title: s(`aboutUs.customers.${key}.title`), text: s(`aboutUs.customers.${key}.description`), image, alt: s(`aboutUs.customers.${key}.title`),
  }));

  return (
    <div className="bg-background">
      <SEOHead
        title={language === 'it' ? "Chi Siamo — La Storia di Kalēa®" :
               language === 'en' ? "About Us — The Kalēa® Story" :
               language === 'de' ? "Über Uns — Kalēa®" :
               "À Propos — Kalēa®"}
        description={`${c.story[0]} ${c.story[1]}`.slice(0, 300)}
        keywords="Kalēa, chi siamo, parquet, cladding, decking, pavimenti sopraelevati, posa pavimenti, Desenzano del Garda"
      />
      <PageHero
        eyebrow={c.eyebrow} title={s('aboutUs.title')} titleSize="long" subtitle={c.subtitle}
        image={heroChiSiamo} imageAlt={c.heroAlt} imagePosition="center 40%" nextId="storia"
        primary={{ text: c.primary, link: "#storia" }}
        secondary={{ text: c.secondary, link: `/${language}/contatti` }}
      />

      <ManifestoText eyebrow={c.manifestoLabel} text={c.manifesto} />

      <section id="storia" className="scroll-mt-20 bg-background px-6 pb-20 md:px-12 md:pb-32">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <ImageReveal src={cardQuality} alt={c.storyAlt} className="aspect-[4/5] w-full rounded-[28px]" />
          <div>
            <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs">
              <span aria-hidden className="h-px w-8 bg-kalea-tan" />{c.storyLabel}
            </p>
            <h2 className="font-heading text-[clamp(2rem,4.5vw,3.5rem)] font-light leading-[1.05] text-foreground">{c.storyTitle}</h2>
            <div className="mt-8 space-y-5 text-base font-light leading-relaxed text-foreground/80 md:text-lg">
              {c.story.map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>
        </div>
      </section>

      {/* Figures counted from the site's own lists. */}
      <StatsCounter stats={[
        { value: surfaces.length, label: c.stats.surfaces },
        { value: parquetCollections.length, label: c.stats.parquet },
        { value: laminatiCollections.length, label: c.stats.laminates },
      ]} />

      <section className="bg-foreground py-20 text-kalea-cream md:py-32">
        <div className="mx-auto mb-12 max-w-7xl px-6 md:px-12">
          <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.28em] text-kalea-tan md:text-xs">{c.offerLabel}</p>
          <h2 className="max-w-3xl font-heading text-[clamp(2rem,5vw,4rem)] font-light leading-[1.05] text-kalea-tan">{c.offerTitle}</h2>
        </div>
        <HorizontalGallery label={c.offerGallery}>
          {surfaces.map((card, i) => (
            <Link key={card.link} to={card.link ?? "#"} draggable={false}
              className="group relative block aspect-[3/4] w-[78vw] shrink-0 snap-center overflow-hidden rounded-[24px] bg-kalea-cream/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kalea-tan sm:w-[46vw] lg:w-[30vw] xl:w-[26vw]">
              <img src={card.image} alt={card.title} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/10 to-transparent" />
              <span className="absolute left-5 top-5 text-sm tabular-nums text-kalea-cream/80">{String(i + 1).padStart(2, "0")}</span>
              <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
                <h3 className="font-heading text-2xl font-light text-kalea-tan md:text-3xl">{card.title}</h3>
                <span className="mt-4 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-kalea-cream">{c.discover}<ArrowUpRight size={14} aria-hidden /></span>
              </div>
            </Link>
          ))}
        </HorizontalGallery>
      </section>

      <section className="bg-background px-6 py-20 md:px-12 md:py-32">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_2fr] lg:gap-20">
          <div>
            <h2 className="font-heading text-[clamp(2rem,4.2vw,3.5rem)] font-light leading-[1.05] text-foreground">{s('aboutUs.valuesTitle')}</h2>
            <p className="mt-6 max-w-sm text-sm font-light leading-relaxed text-foreground/70">{s('aboutUs.valuesSubtitle')}</p>
          </div>
          <ol>
            {values.map((v, i) => (
              <li key={v.title} className="grid grid-cols-[auto_1fr] gap-x-6 border-t border-foreground/15 py-7 last:border-b md:grid-cols-[auto_1fr_2fr] md:items-baseline">
                <span aria-hidden className="text-sm tabular-nums text-foreground/50">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-heading text-2xl font-light text-foreground md:text-3xl">{v.title}</h3>
                <p className="col-start-2 mt-2 text-sm font-light leading-relaxed text-foreground/75 md:col-start-3 md:mt-0 md:text-base">{v.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <StickyStory eyebrow={c.customersLabel} title={s('aboutUs.customersTitle')} steps={customers} />

      <FinalCTA
        title={s('aboutUs.ctaTitle')} text={s('aboutUs.ctaSubtitle')}
        primary={{ text: s('aboutUs.ctaButton'), link: `/${language}/contatti` }}
      />
    </div>
  );
};

export default ChiSiamo;
