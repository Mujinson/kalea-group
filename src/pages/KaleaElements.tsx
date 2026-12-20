import { useTranslation } from "@/i18n/useTranslation";
import SEOHead from "@/components/SEOHead";
import { PageHero, ManifestoText, ImageReveal, FinalCTA, MagneticButton } from "@/components/kit";
import UsageBadges from "@/components/site/UsageBadges";
import hero from "@/assets/product-kalea-elements.png";
import vapor from "@/assets/underlay-hydro-vapor.jpg";
import care from "@/assets/card-parquet-ambient.jpg";

const T = {
  it: {
    eyebrow: "Accessori", manifesto: "Un parquet dura quanto ciò che ha sotto e la cura che riceve sopra.", ctaTitle: "Parliamone sul tuo pavimento.", ctaText: "Ti diciamo quale sottofondo e quale manutenzione servono al tuo parquet.",
    seoTitle: "Kalēa Elements: Vapor Line e cura del parquet | Kalēa®",
    seoDesc: "Kalēa Elements: il materassino Kalēa Vapor Line e la linea di detergenti per pulizia e manutenzione del parquet.",
    sub: "Gli accessori Kalēa® per posare bene e far durare il parquet.",
    soon: "In arrivo", info: "Chiedi informazioni",
    items: [
      { name: "Kalēa Vapor Line", text: "Materassino sottopavimento con barriera al vapore: protegge il parquet dall'umidità del massetto, attenua il rumore da calpestio e livella le piccole imperfezioni." },
      { name: "Linea pulizia e manutenzione", text: "Detergenti e prodotti di manutenzione studiati per parquet verniciati e oliati: pulizia quotidiana delicata e ravvivanti per mantenere la finitura nel tempo." },
    ],
  },
  en: {
    eyebrow: "Accessories", manifesto: "A parquet lasts as long as what lies beneath it and the care it receives on top.", ctaTitle: "Let's talk about your floor.", ctaText: "We tell you which underlay and which care your parquet needs.",
    seoTitle: "Kalēa Elements: Vapor Line and parquet care | Kalēa®",
    seoDesc: "Kalēa Elements: the Kalēa Vapor Line underlay and the cleaning and maintenance line for parquet.",
    sub: "Kalēa® accessories to install parquet properly and make it last.",
    soon: "Coming soon", info: "Ask for information",
    items: [
      { name: "Kalēa Vapor Line", text: "Underlay with vapour barrier: protects the parquet from screed moisture, reduces footfall noise and evens out small irregularities." },
      { name: "Cleaning and care line", text: "Cleaners and maintenance products designed for lacquered and oiled parquet: gentle daily cleaning and refreshers that keep the finish over time." },
    ],
  },
  de: {
    eyebrow: "Zubehör", manifesto: "Ein Parkett hält so lange wie das, was darunter liegt, und die Pflege, die es von oben erhält.", ctaTitle: "Sprechen wir über Ihren Boden.", ctaText: "Wir sagen Ihnen, welche Unterlage und welche Pflege Ihr Parkett braucht.",
    seoTitle: "Kalēa Elements: Vapor Line und Parkettpflege | Kalēa®",
    seoDesc: "Kalēa Elements: die Trittschalldämmung Kalēa Vapor Line und die Reinigungs- und Pflegelinie für Parkett.",
    sub: "Kalēa®-Zubehör, damit Parkett richtig verlegt wird und lange hält.",
    soon: "Demnächst", info: "Informationen anfragen",
    items: [
      { name: "Kalēa Vapor Line", text: "Unterlage mit Dampfsperre: schützt das Parkett vor Estrichfeuchte, reduziert Trittschall und gleicht kleine Unebenheiten aus." },
      { name: "Reinigungs- und Pflegelinie", text: "Reiniger und Pflegeprodukte für lackiertes und geöltes Parkett: sanfte tägliche Reinigung und Auffrischer, die die Oberfläche lange erhalten." },
    ],
  },
  fr: {
    eyebrow: "Accessoires", manifesto: "Un parquet dure autant que ce qu'il a dessous et que le soin qu'il reçoit dessus.", ctaTitle: "Parlons de votre sol.", ctaText: "Nous vous disons quelle sous-couche et quel entretien conviennent à votre parquet.",
    seoTitle: "Kalēa Elements : Vapor Line et entretien du parquet | Kalēa®",
    seoDesc: "Kalēa Elements : la sous-couche Kalēa Vapor Line et la ligne de nettoyage et d'entretien du parquet.",
    sub: "Les accessoires Kalēa® pour bien poser le parquet et le faire durer.",
    soon: "Bientôt", info: "Demander des informations",
    items: [
      { name: "Kalēa Vapor Line", text: "Sous-couche avec pare-vapeur : protège le parquet de l'humidité de la chape, réduit les bruits de pas et compense les petites irrégularités." },
      { name: "Ligne nettoyage et entretien", text: "Nettoyants et produits d'entretien pour parquets vernis et huilés : nettoyage quotidien délicat et rénovateurs qui préservent la finition." },
    ],
  },
};

const KaleaElements = () => {
  const { language } = useTranslation();
  const t = T[language as keyof typeof T] ?? T.it;
  const imgs = [vapor, care];
  return (
    <div className="bg-background">
      <SEOHead title={t.seoTitle} description={t.seoDesc} keywords="Kalea Vapor Line, materassino parquet, barriera vapore parquet, detergente parquet, manutenzione parquet" />
      <PageHero eyebrow={t.eyebrow} title="Kalēa Elements" titleSize="long" subtitle={t.sub} image={hero} imageAlt="Kalēa Elements" nextId="elements"
        primary={{ text: t.info, link: `/${language}/contatti` }}>
        <UsageBadges indoor tone="dark" />
      </PageHero>

      <ManifestoText text={t.manifesto} />

      <section id="elements" className="scroll-mt-20 bg-background px-6 pb-24 md:px-12 md:pb-36">
        <div className="mx-auto max-w-7xl space-y-20 md:space-y-32">
          {t.items.map((it, i) => (
            <article key={it.name} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
              <ImageReveal src={imgs[i]!} alt={it.name} className={`aspect-[4/3] w-full rounded-[28px] ${i % 2 ? "lg:order-2" : ""}`} />
              <div>
                <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs">
                  <span aria-hidden className="h-px w-8 bg-kalea-tan" />{String(i + 1).padStart(2, "0")} · {t.soon}
                </p>
                <h2 className="font-heading text-[clamp(2rem,4.5vw,3.5rem)] font-light leading-[1.05] text-foreground">{it.name}</h2>
                <p className="mt-6 max-w-xl text-base font-light leading-relaxed text-foreground/75 md:text-lg">{it.text}</p>
                <div className="mt-8"><MagneticButton to={`/${language}/contatti`} tone="outline">{t.info}</MagneticButton></div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <FinalCTA image={care} title={t.ctaTitle} text={t.ctaText} primary={{ text: t.info, link: `/${language}/contatti` }} />
    </div>
  );
};

export default KaleaElements;
