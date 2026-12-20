import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { Link } from "@/lib/router-compat";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import cardExternoAmbient from "@/assets/card-externo-ambient.jpg";
import cardParquetAmbient from "@/assets/card-parquet-ambient.jpg";
import sopraelevatiHero from "@/assets/sopraelevati/hero.webp";
import serviziImg from "@/assets/parquet-extra/villa.webp";
import elementsImg from "@/assets/product-kalea-elements.png";
import claddingAsset from "@/assets/cladding-esterno-ravaioli.webp.asset.json";
import UsageBadges from "@/components/site/UsageBadges";

// Homepage "what we do" cards: parquet, cladding, decking, raised floors, parquet services, Kalēa Elements.
const CARDS = {
  it: [
    ["Parquet", "Fornitura e posa di parquet in legno, con laminati tecnici come alternativa."],
    ["Cladding & Ceiling", "Rivestimenti in legno a doghe per pareti interne e facciate esterne."],
    ["Decking", "Pavimenti in legno e composito per terrazze, giardini e bordo piscina."],
    ["Pavimenti sopraelevati", "Sistemi modulari ispezionabili per terrazze, coperture e uffici."],
    ["Servizi parquet", "Lamatura, levigatura, verniciatura, oliatura e rigenerazione del parquet."],
    ["Kalēa Elements", "Il materassino Kalēa Vapor Line e i prodotti per la cura del parquet."],
  ],
  en: [
    ["Parquet", "Supply and installation of wood parquet, with technical laminates as an alternative."],
    ["Cladding & Ceiling", "Slatted wood cladding for interior walls and exterior façades."],
    ["Decking", "Wood and composite decking for terraces, gardens and pool surrounds."],
    ["Raised floors", "Modular, accessible systems for terraces, roofs and offices."],
    ["Parquet services", "Sanding, lacquering, oiling and restoration of parquet."],
    ["Kalēa Elements", "The Kalēa Vapor Line underlay and parquet care products."],
  ],
  de: [
    ["Parkett", "Lieferung und Verlegung von Holzparkett, mit technischem Laminat als Alternative."],
    ["Cladding & Ceiling", "Holzverkleidungen mit Leisten für Innenwände und Fassaden."],
    ["Terrassendielen", "Holz- und Bambusdielen für Terrassen, Gärten und Poolbereiche."],
    ["Doppelböden", "Modulare, zugängliche Systeme für Terrassen, Dächer und Büros."],
    ["Parkett-Service", "Schleifen, Lackieren, Ölen und Sanieren von Parkett."],
    ["Kalēa Elements", "Die Unterlage Kalēa Vapor Line und Pflegeprodukte für Parkett."],
  ],
  fr: [
    ["Parquet", "Fourniture et pose de parquet en bois, avec stratifiés techniques en alternative."],
    ["Cladding & Ceiling", "Bardage bois à lames pour murs intérieurs et façades."],
    ["Terrasses bois", "Lames en bois et composite pour terrasses, jardins et bords de piscine."],
    ["Planchers surélevés", "Systèmes modulaires accessibles pour terrasses, toitures et bureaux."],
    ["Services parquet", "Ponçage, vitrification, huilage et rénovation du parquet."],
    ["Kalēa Elements", "La sous-couche Kalēa Vapor Line et les produits d'entretien du parquet."],
  ],
} as const;

interface Surface {
  title: string;
  description: string;
  link?: string;
  image: string;
  comingSoon?: boolean;
  indoor?: boolean;
  outdoor?: boolean;
}

const StackCard = ({ surface, index, total, progress, discover }: { surface: Surface; index: number; total: number; progress: MotionValue<number>; discover: string }) => {
  // While the next card slides in, this one shrinks but stays fully opaque.
  const start = index / total;
  const end = (index + 1) / total;
  const isLast = index === total - 1;
  const scale = useTransform(progress, [start, end], [1, isLast ? 1 : 0.85]);
  const dark = index % 2 === 1;
  return (
    <div className="sticky h-[78vh] md:h-[80vh] mb-[6vh]" style={{ top: "88px" }}>
      <motion.div style={{ scale }} className="h-full origin-top">
        <Link to={surface.link!} className={`group grid h-full grid-rows-[45%_1fr] md:grid-rows-1 md:grid-cols-2 overflow-hidden rounded-[2rem] md:rounded-[2.5rem] ${dark ? "bg-foreground text-background" : "bg-[#EFE4D2] text-foreground"}`}>
          <div className={`relative overflow-hidden ${dark ? "md:order-2" : ""}`}>
            <img src={surface.image} alt={surface.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105" />
          </div>
          <div className="flex flex-col justify-center items-center text-center p-6 md:p-12 min-w-0 [container-type:inline-size]">
            <div className="mb-5"><UsageBadges indoor={surface.indoor} outdoor={surface.outdoor} tone={dark ? "dark" : "light"} showLabel={false} /></div>
            <span className={`text-xs uppercase tracking-[0.25em] mb-4 ${dark ? "text-kalea-tan" : "text-foreground/50"}`}>0{index + 1}</span>
            <h3 className={`text-[clamp(1.25rem,8cqi,3.75rem)] max-w-full font-heading font-bold mb-3 md:mb-5 whitespace-nowrap ${dark ? "text-kalea-tan" : ""}`}>{surface.title}</h3>
            <p className={`text-base md:text-lg font-light max-w-md leading-relaxed mb-8 ${dark ? "text-kalea-cream/80" : "text-foreground/70"}`}>{surface.description}</p>
            <span className={`inline-flex items-center gap-2 rounded-full border px-6 py-2.5 text-sm font-medium transition-colors ${dark ? "border-kalea-tan text-kalea-tan group-hover:bg-kalea-tan group-hover:text-foreground" : "border-foreground group-hover:bg-foreground group-hover:text-background"}`}>
              {discover}
              <ArrowRight size={14} className="transition-transform duration-500 group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      </motion.div>
    </div>
  );
};

/** The six "what we do" cards: single source for the homepage and Discover Kalēa. */
export function surfaceCards(language: string): Surface[] {
  const c = CARDS[language as keyof typeof CARDS] ?? CARDS.it;
  const meta: Omit<Surface, "title" | "description">[] = [
    { link: `/${language}/parquet`, image: cardParquetAmbient, indoor: true },
    { link: `/${language}/cladding`, image: claddingAsset.url, indoor: true, outdoor: true },
    { link: `/${language}/externo`, image: cardExternoAmbient, outdoor: true },
    { link: `/${language}/sopraelevati`, image: sopraelevatiHero, indoor: true, outdoor: true },
    { link: `/${language}/servizi/levigatura-verniciatura-oliatura`, image: serviziImg, indoor: true },
    { link: `/${language}/kalea-elements`, image: elementsImg, indoor: true },
  ];
  return meta.map((m, i) => ({ ...m, title: c[i]![0], description: c[i]![1] }));
}

const IndoorOutdoorSection = () => {
  const { language, t } = useTranslation();
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ["start start", "end end"] });

  const surfaces = surfaceCards(language);

  return (
    <section className="relative bg-background flex flex-col px-4 md:px-8 lg:px-12 py-10">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-8 md:mb-12 max-w-3xl mx-auto"
      >
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-foreground mb-3">
          {t('surfaces.sectionTitle')}
        </h2>
        <p className="text-base md:text-lg text-foreground/70 font-light">
          {t('surfaces.sectionSubtitle')}
        </p>
      </motion.div>

      {/* Stacked cards: each pins, then shrinks as the next one slides over it, without fading. */}
      <div ref={stackRef} className="relative w-full max-w-[1600px] mx-auto">
        {surfaces.map((surface, index) => (
          <StackCard key={surface.title} surface={surface} index={index} total={surfaces.length} progress={scrollYProgress} discover={t('surfaces.discover')} />
        ))}
      </div>

      {/* Bottom connector text */}
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.3 }}
        className="text-center text-sm md:text-base text-foreground/60 font-light max-w-2xl mx-auto mt-8 md:mt-12 leading-relaxed"
      >
        {t('surfaces.bottomText')}
      </motion.p>
    </section>
  );
};

export default IndoorOutdoorSection;
