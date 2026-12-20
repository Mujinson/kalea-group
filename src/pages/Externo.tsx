import { useState } from "react";
import { Link } from "@/lib/router-compat";
import { ArrowUpRight, Search } from "lucide-react";
import OutdoorWoodCollections, { outdoorWoodGroups } from "@/components/site/OutdoorWoodCollections";
import { outdoorSelectionCollections } from "@/pages/OutdoorSelection";
import UsageBadges from "@/components/site/UsageBadges";
import ProductLightbox from "@/components/ProductLightbox";
import CarouselWheel3D from "@/components/CarouselWheel3D";
import SEOHead from "@/components/SEOHead";
import { useTranslation } from "@/i18n/useTranslation";
import { externoCopy } from "@/i18n/pages/externo";
import { externoTraditional, externoSkudo, type ExternoProduct } from "@/data/externoProducts";
import { PageHero, HorizontalGallery, StatsCounter, ManifestoText, ImageReveal, MarqueeStrip, FinalCTA } from "@/components/kit";
import heroOutdoorAsset from "@/assets/outdoor-decking-cladding-hero.webp.asset.json";
import lifestylePool from "@/assets/externo/lifestyle-pool.webp";
import lifestyleTraditional from "@/assets/externo/lifestyle-traditional.webp";

const Externo = () => {
  const { language, t } = useTranslation();
  const c = externoCopy(language);
  const [selectedProduct, setSelectedProduct] = useState<ExternoProduct | null>(null);

  const collections = [
    { title: "Externo Traditional", image: lifestyleTraditional, tagline: t("externo.traditionalSubtitle"), anchor: "#traditional" },
    { title: "Externo Skudo", image: lifestylePool, tagline: t("externo.skudoSubtitle"), anchor: "#skudo" },
    ...outdoorSelectionCollections.map((o) => ({ title: o.name, image: o.image, tagline: c.collections.taglines[o.slug] ?? o.tagline, anchor: null as string | null })),
  ];
  const finishes = [
    { id: "traditional", data: externoTraditional, title: t("externo.traditionalTitle"), subtitle: t("externo.traditionalSubtitle"), desc: t("externo.traditionalDesc") },
    { id: "skudo", data: externoSkudo, title: t("externo.skudoTitle"), subtitle: t("externo.skudoSubtitle"), desc: t("externo.skudoDesc") },
  ];
  const woods = outdoorWoodGroups.decking.flatMap((g) => g.items);
  const cardClass = "group relative block aspect-[3/4] w-[78vw] shrink-0 snap-center overflow-hidden rounded-[24px] bg-kalea-cream/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kalea-tan sm:w-[46vw] lg:w-[30vw] xl:w-[26vw]";

  return (
    <>
      <div className="relative bg-background">
      <SEOHead
        title={language === 'it' ? "Outdoor Selection — Decking per Esterni | Kalēa®" :
               language === 'en' ? "Outdoor Selection — Outdoor Decking | Kalēa®" :
               language === 'de' ? "Outdoor Selection — Terrassendielen für Außen | Kalēa®" :
               "Outdoor Selection — Terrasse Extérieure | Kalēa®"}
        description={language === 'it' ? "EXTERNO® di Kalēa®: decking in MgO per esterni, impermeabile, resistente a UV e gelo. Zero manutenzione, aspetto legno naturale." :
                     language === 'en' ? "EXTERNO® by Kalēa®: outdoor MgO decking, waterproof, UV and frost resistant. Zero maintenance, natural wood look." :
                     language === 'de' ? "EXTERNO® von Kalēa®: MgO-Terrassendielen für Außen, wasserdicht, UV- und frostbeständig. Wartungsfrei." :
                     "EXTERNO® par Kalēa® : terrasse en MgO pour extérieurs, imperméable, résistant UV et gel. Zéro entretien."}
        keywords="decking esterno, decking MgO, pavimento esterno impermeabile, decking senza manutenzione, terrazza pavimento, decking resistente gelo, pavimento esterno effetto legno"
      />
      <PageHero
        eyebrow={c.hero.eyebrow} title="Outdoor Selection" titleSize="long" subtitle={t("externo.heroSubtitle")}
        image={heroOutdoorAsset.url} imageAlt={c.hero.alt} nextId="collezioni"
        primary={{ text: c.hero.primary, link: "#collezioni" }}
        secondary={{ text: c.hero.secondary, link: `/${language}/sopralluogo` }}
      >
        <UsageBadges outdoor tone="dark" />
      </PageHero>

      {/* Every outdoor collection first, right under the hero. */}
      <section id="collezioni" className="scroll-mt-20 bg-foreground py-20 text-kalea-cream md:py-32">
        <div className="mx-auto mb-12 max-w-7xl px-6 md:mb-16 md:px-12">
          <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-kalea-tan md:text-xs">
            <span aria-hidden className="h-px w-8 bg-kalea-tan" />{c.collections.eyebrow}
          </p>
          <h2 className="max-w-3xl font-heading text-[clamp(2rem,5vw,4rem)] font-light leading-[1.05] text-kalea-tan">{c.collections.title}</h2>
          <p className="mt-5 max-w-md text-base font-light text-kalea-cream/75 md:text-lg">{c.collections.text}</p>
        </div>
        <HorizontalGallery label={c.collections.galleryLabel}>
          {collections.map((col, i) => {
            const inner = (
              <>
                <img src={col.image} alt={col.title} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/10 to-transparent" />
                <span className="absolute left-5 top-5 font-heading text-sm tabular-nums text-kalea-cream/80">{String(i + 1).padStart(2, "0")}</span>
                <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
                  <h3 className="whitespace-nowrap font-heading text-2xl font-light text-kalea-tan md:text-3xl">{col.title}</h3>
                  <p className="mt-1 text-sm font-light text-kalea-cream/80">{col.tagline}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-kalea-cream">
                    {col.anchor ? c.collections.finishes : c.collections.ask}<ArrowUpRight size={14} aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </>
            );
            return col.anchor
              ? <a key={col.title} href={col.anchor} draggable={false} className={cardClass}>{inner}</a>
              : <Link key={col.title} to={`/${language}/contatti`} draggable={false} className={cardClass}>{inner}</Link>;
          })}
        </HorizontalGallery>
      </section>

      {/* Figures counted from the page's own lists, not invented. */}
      <StatsCounter stats={[
        { value: collections.length, label: c.stats.collections },
        { value: woods.length, label: c.stats.woods },
        { value: externoTraditional.products.length + externoSkudo.products.length, label: c.stats.finishes },
      ]} />

      <ManifestoText eyebrow={t("externo.lifestyleTitle")} text={t("externo.lifestyleDesc")} as="h2" />

      {/* Two photographs set off-grid, like a magazine spread. */}
      <section className="bg-background px-6 pb-20 md:px-12 md:pb-32">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-12 md:gap-10">
          <ImageReveal src={lifestylePool} alt={c.lifestyle.poolAlt} className="aspect-[4/5] w-full rounded-[28px] md:col-span-7 md:aspect-[4/3]" />
          <div className="md:col-span-5 md:pt-32">
            <ImageReveal src={lifestyleTraditional} alt={c.lifestyle.terraceAlt} className="aspect-[4/5] w-full rounded-[28px]" />
            <p className="mt-8 text-base font-light leading-relaxed text-foreground/75 md:text-lg">{t("externo.lifestyleFooter")}</p>
          </div>
        </div>
      </section>

      <OutdoorWoodCollections kind="decking" id="essenze" />

      <CarouselWheel3D
        title="Externo Traditional"
        planks={externoTraditional.products.map(p => ({ id: p.id, name: p.name, image: p.image }))}
        link="/externo"
      />
      <CarouselWheel3D
        title="Externo Skudo"
        planks={externoSkudo.products.map(p => ({ id: p.id, name: p.name, image: p.image }))}
        link="/externo"
        direction={-1}
      />

      {/* Finishes of the two Externo lines: each swatch opens the enlarged view. */}
      <div className="bg-foreground text-kalea-cream">
        {finishes.map((f) => (
          <section key={f.id} id={f.id} className="scroll-mt-20 px-6 py-20 md:px-12 md:py-28">
            <div className="mx-auto grid max-w-7xl gap-12 border-t border-kalea-cream/20 pt-12 lg:grid-cols-[1fr_2fr] lg:gap-20">
              <div>
                <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.28em] text-kalea-tan md:text-xs">{c.finishes.eyebrow}</p>
                <h2 className="font-heading text-[clamp(2rem,4.2vw,3.5rem)] font-light leading-[1.05] text-kalea-tan">{f.title}</h2>
                <p className="mt-4 text-sm uppercase tracking-[0.18em] text-kalea-cream/70">{f.subtitle}</p>
                <p className="mt-6 max-w-sm font-light leading-relaxed text-kalea-cream/80">{f.desc}</p>
              </div>
              <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 xl:grid-cols-4">
                {f.data.products.map((product) => (
                  <li key={product.id}>
                    <button
                      type="button" onClick={() => setSelectedProduct(product)} aria-label={`${c.finishes.zoom}: ${product.name}`}
                      className="group block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kalea-tan"
                    >
                      <span className="relative block aspect-square overflow-hidden rounded-2xl bg-kalea-cream/5">
                        <img src={product.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110" />
                        <span aria-hidden className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-foreground/60 text-kalea-cream backdrop-blur-sm"><Search size={15} /></span>
                      </span>
                      <span className="mt-3 block whitespace-nowrap font-heading text-base text-kalea-cream md:text-lg">{product.name}</span>
                      <span className="block text-xs text-kalea-cream/60">{product.finish}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>

      <MarqueeStrip items={woods.map((p) => p.name)} />

      <FinalCTA
        title={t("externo.ctaTitle")} text={t("externo.ctaDesc")} image={lifestylePool} imageAlt={c.cta.alt}
        primary={{ text: t("externo.ctaButton"), link: `/${language}/contatti` }}
        secondary={{ text: c.cta.secondary, link: `/${language}/cladding` }}
      />
    </div>

    <ProductLightbox
      open={!!selectedProduct}
      image={selectedProduct?.image}
      name={selectedProduct?.name}
        visualizerSlug={selectedProduct ? `externo-${selectedProduct.id}` : undefined}
      onOpenChange={(open) => {
        if (!open) setSelectedProduct(null);
      }}
    />
    </>
  );
};

export default Externo;
