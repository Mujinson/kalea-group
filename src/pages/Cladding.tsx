import OutdoorWoodCollections from "@/components/site/OutdoorWoodCollections";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useTranslation } from "@/i18n/useTranslation";
import SEOHead from "@/components/SEOHead";
import AnimatedTitle from "@/components/AnimatedTitle";
import UsageBadges from "@/components/site/UsageBadges";
import interno from "@/assets/biowall/raw-oak.webp";
import interno2 from "@/assets/biowall/timber.webp";
import esternoAsset from "@/assets/cladding-esterno-ravaioli.webp.asset.json";

const T = {
  it: {
    seoTitle: "Cladding & Ceiling in legno interno ed esterno | Kalēa®",
    seoDesc: "Rivestimenti in legno a doghe per pareti interne e facciate esterne: progettazione, fornitura e posa Kalēa® in tutta Italia.",
    hero: "Cladding & Ceiling", heroSub: "Rivestimenti in legno a doghe per pareti interne e facciate esterne, progettati e posati dalle nostre squadre.",
    inTitle: "Cladding interno", inText: "Pareti, boiserie, testate letto e controsoffitti in legno a doghe. Calore, acustica migliore e continuità con il parquet: lo stesso legno dal pavimento alla parete.",
    inPoints: ["Pareti e boiserie a doghe", "Controsoffitti in legno", "Abbinamento con il parquet", "Posa su listelli o a colla"],
    outTitle: "Cladding esterno", outText: "Facciate ventilate e rivestimenti esterni in legno trattato per resistere a sole, pioggia e gelo. Sottostruttura, ventilazione e fissaggi a scomparsa curati dalle nostre squadre.",
    outPoints: ["Facciate ventilate a doghe", "Legni durabili e termotrattati", "Fissaggi a scomparsa", "Abbinamento con il decking"],
    cta: "Richiedi un sopralluogo",
  },
  en: {
    seoTitle: "Cladding & Ceiling: indoor and outdoor wood | Kalēa®",
    seoDesc: "Slatted wood cladding for interior walls and exterior façades: design, supply and installation by Kalēa® across Italy.",
    hero: "Cladding & Ceiling", heroSub: "Slatted wood cladding for interior walls and exterior façades, designed and installed by our own crews.",
    inTitle: "Indoor cladding", inText: "Walls, panelling, headboards and ceilings in slatted wood. Warmth, better acoustics and continuity with the parquet: the same wood from floor to wall.",
    inPoints: ["Slatted walls and panelling", "Wooden ceilings", "Matched with the parquet", "Batten or glue installation"],
    outTitle: "Outdoor cladding", outText: "Ventilated façades and exterior wood cladding treated to withstand sun, rain and frost. Substructure, ventilation and hidden fixings handled by our crews.",
    outPoints: ["Slatted ventilated façades", "Durable and thermo-treated woods", "Hidden fixings", "Matched with the decking"],
    cta: "Book a site visit",
  },
  de: {
    seoTitle: "Cladding & Ceiling aus Holz, innen und außen | Kalēa®",
    seoDesc: "Holzverkleidungen mit Leisten für Innenwände und Fassaden: Planung, Lieferung und Montage von Kalēa® in ganz Italien.",
    hero: "Cladding & Ceiling", heroSub: "Holzverkleidungen mit Leisten für Innenwände und Fassaden, geplant und montiert von unseren eigenen Teams.",
    inTitle: "Verkleidung innen", inText: "Wände, Paneele, Kopfteile und Decken aus Holzleisten. Wärme, bessere Akustik und Kontinuität mit dem Parkett: dasselbe Holz vom Boden bis zur Wand.",
    inPoints: ["Wände und Paneele mit Leisten", "Holzdecken", "Passend zum Parkett", "Montage auf Latten oder verklebt"],
    outTitle: "Verkleidung außen", outText: "Hinterlüftete Fassaden und Außenverkleidungen aus behandeltem Holz, beständig gegen Sonne, Regen und Frost. Unterkonstruktion, Belüftung und verdeckte Befestigung durch unsere Teams.",
    outPoints: ["Hinterlüftete Leistenfassaden", "Langlebige und thermobehandelte Hölzer", "Verdeckte Befestigung", "Passend zur Terrasse"],
    cta: "Vor-Ort-Termin anfragen",
  },
  fr: {
    seoTitle: "Cladding & Ceiling en bois, intérieur et extérieur | Kalēa®",
    seoDesc: "Bardage bois à lames pour murs intérieurs et façades : conception, fourniture et pose par Kalēa® dans toute l'Italie.",
    hero: "Cladding & Ceiling", heroSub: "Bardage bois à lames pour murs intérieurs et façades, conçu et posé par nos propres équipes.",
    inTitle: "Bardage intérieur", inText: "Murs, lambris, têtes de lit et plafonds en lames de bois. Chaleur, meilleure acoustique et continuité avec le parquet : le même bois du sol au mur.",
    inPoints: ["Murs et lambris à lames", "Plafonds en bois", "Assorti au parquet", "Pose sur tasseaux ou collée"],
    outTitle: "Bardage extérieur", outText: "Façades ventilées et bardages extérieurs en bois traité pour résister au soleil, à la pluie et au gel. Ossature, ventilation et fixations invisibles réalisées par nos équipes.",
    outPoints: ["Façades ventilées à lames", "Bois durables et thermo-traités", "Fixations invisibles", "Assorti à la terrasse"],
    cta: "Demander une visite",
  },
};

function Block({ title, text, points, image, reverse, indoor, outdoor }: { title: string; text: string; points: string[]; image: string; reverse?: boolean; indoor?: boolean; outdoor?: boolean }) {
  return (
    <section className="py-16 md:py-24 px-4 md:px-8 lg:px-12 bg-background">
      <div className={`max-w-6xl mx-auto grid md:grid-cols-2 gap-8 md:gap-14 items-center ${reverse ? "md:[&>*:first-child]:order-2" : ""}`}>
        <motion.img initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
          src={image} alt={title} loading="lazy" className="w-full aspect-[4/3] object-cover rounded-2xl" />
        <div>
          <UsageBadges indoor={indoor} outdoor={outdoor} showLabel={false} />
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground mt-4 mb-4">{title}</h2>
          <p className="text-base md:text-lg text-foreground/70 font-light leading-relaxed mb-6">{text}</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {points.map((p) => <li key={p} className="text-sm text-foreground/80 border-l-2 border-kalea-tan pl-3">{p}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

const Cladding = () => {
  const { language } = useTranslation();
  const t = T[language as keyof typeof T] ?? T.it;
  return (
    <div className="bg-background">
      <SEOHead title={t.seoTitle} description={t.seoDesc} keywords="cladding legno, rivestimento legno parete, facciata in legno, rivestimento a doghe, boiserie legno" />
      <section className="relative h-[70vh] min-h-[480px] w-full overflow-hidden">
        <img src={esternoAsset.url} alt="Cladding Kalēa" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/70" />
        <div className="relative z-10 h-full container-custom flex flex-col justify-end pb-16 md:pb-24">
          <div className="max-w-3xl">
            <AnimatedTitle text={t.hero} className="text-4xl md:text-6xl lg:text-7xl text-kalea-tan font-bold tracking-tight mb-4" />
            <p className="text-base md:text-lg lg:text-xl text-kalea-cream/80 font-light max-w-2xl mb-5">{t.heroSub}</p>
            <UsageBadges indoor outdoor tone="dark" />
          </div>
        </div>
      </section>
      <Block title={t.inTitle} text={t.inText} points={t.inPoints} image={interno} indoor />
      <Block title={t.outTitle} text={t.outText} points={t.outPoints} image={interno2} reverse outdoor />
      <OutdoorWoodCollections kind="cladding" />
      <section className="py-12 px-4 text-center bg-background">
        <Link to={`/${language}/contatti`} className="inline-flex items-center rounded-full bg-foreground text-background px-8 py-3 text-sm font-medium hover:opacity-90">{t.cta}</Link>
      </section>
    </div>
  );
};

export default Cladding;
