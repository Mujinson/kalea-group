import { useTranslation } from "@/i18n/useTranslation";
import SEOHead from "@/components/SEOHead";
import UsageBadges from "@/components/site/UsageBadges";
import OutdoorWoodCollections, { outdoorWoodGroups } from "@/components/site/OutdoorWoodCollections";
import { claddingCopy } from "@/i18n/pages/cladding";
import { PageHero, ManifestoText, StickyStory, SpecSheet, MarqueeStrip, FinalCTA, MagneticButton } from "@/components/kit";
import slats from "@/assets/biowall/hero.webp";
import living from "@/assets/biowall/timber.webp";
// Provisional pictures from the supplier Ravaioli: high-resolution façade and a wooden ceiling.
import facadeAsset from "@/assets/cladding-facciata-ravaioli-hd.webp.asset.json";
import ceilingAsset from "@/assets/soffitto-legno-ravaioli.webp.asset.json";
import terraceAsset from "@/assets/outdoor-decking-cladding-hero.webp.asset.json";

const Cladding = () => {
  const { language } = useTranslation();
  const c = claddingCopy(language);
  const storyImages = [
    { image: slats, position: "70% 30%" },
    { image: facadeAsset.url, position: "center" },
    { image: ceilingAsset.url, position: "center" },
    { image: living, position: "center 80%" },
  ];
  const sides = [
    { n: "01", title: c.duo.inTitle, text: c.duo.inText, points: c.duo.inPoints, indoor: true },
    { n: "02", title: c.duo.outTitle, text: c.duo.outText, points: c.duo.outPoints, outdoor: true },
  ];

  return (
    <div className="bg-background">
      <SEOHead title={c.seoTitle} description={c.seoDesc} keywords="cladding legno, rivestimento legno parete, facciata in legno, rivestimento a doghe, boiserie legno" />

      <PageHero
        eyebrow={c.hero.eyebrow} title={c.hero.title} subtitle={c.hero.subtitle} titleSize="long"
        image={living} imageAlt={c.hero.alt} nextId="manifesto"
        primary={{ text: c.hero.primary, link: "#essenze" }}
        secondary={{ text: c.hero.secondary, link: `/${language}/sopralluogo` }}
      >
        <UsageBadges indoor outdoor tone="dark" />
      </PageHero>

      <ManifestoText id="manifesto" eyebrow={c.manifesto.eyebrow} text={c.manifesto.text} as="h2" />

      {/* Indoor and outdoor side by side, set as two printed columns instead of two cards. */}
      <section className="border-t border-foreground/10 bg-background px-6 py-20 md:px-12 md:py-32">
        <div className="mx-auto max-w-7xl">
          <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs">
            <span aria-hidden className="h-px w-8 bg-kalea-tan" />{c.duo.eyebrow}
          </p>
          <h2 className="mb-14 max-w-3xl font-heading text-[clamp(2rem,5vw,4rem)] font-light leading-[1.05] md:mb-24">{c.duo.title}</h2>
          <div className="grid gap-16 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-foreground/15">
            {sides.map((s, i) => (
              <article key={s.n} className={i === 0 ? "lg:pr-16" : "lg:pl-16"}>
                <p aria-hidden className="font-heading text-[clamp(4rem,10vw,8rem)] font-light leading-none text-kalea-tan">{s.n}</p>
                <h3 className="mt-6 font-heading text-3xl font-light md:text-4xl">{s.title}</h3>
                <div className="mt-4"><UsageBadges indoor={s.indoor} outdoor={s.outdoor} showLabel={false} /></div>
                <p className="mt-6 max-w-md text-base font-light leading-relaxed text-foreground/75 md:text-lg">{s.text}</p>
                <ul className="mt-8">
                  {s.points.map((p) => <li key={p} className="border-t border-foreground/15 py-4 text-sm md:text-base">{p}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <StickyStory
        eyebrow={c.story.eyebrow} title={c.story.title}
        steps={c.story.steps.map((s, i) => ({ ...s, ...storyImages[i]!, alt: c.story.alts[i]! }))}
      />

      <OutdoorWoodCollections kind="cladding" id="essenze" />

      <SpecSheet eyebrow={c.specs.eyebrow} title={c.specs.title} note={c.specs.note} rows={c.specs.rows}>
        <MagneticButton to={`/${language}/contatti`} tone="dark">{c.specs.cta}</MagneticButton>
      </SpecSheet>

      <MarqueeStrip items={outdoorWoodGroups.cladding.flatMap((g) => g.items.map((p) => p.name))} />

      <FinalCTA
        eyebrow={c.cta.eyebrow} title={c.cta.title} text={c.cta.text} image={terraceAsset.url} imageAlt={c.cta.alt}
        primary={{ text: c.cta.primary, link: `/${language}/sopralluogo` }}
        secondary={{ text: c.cta.secondary, link: `/${language}/externo` }}
      />
    </div>
  );
};

export default Cladding;
