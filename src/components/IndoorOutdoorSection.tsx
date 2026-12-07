import { motion } from "framer-motion";
import { Link } from "react-router-dom";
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
    ["Cladding", "Rivestimenti in legno a doghe per pareti interne e facciate esterne."],
    ["Decking", "Pavimenti in legno e composito per terrazze, giardini e bordo piscina."],
    ["Pavimenti sopraelevati", "Sistemi modulari ispezionabili per terrazze, coperture e uffici."],
    ["Servizi parquet", "Lamatura, levigatura, verniciatura, oliatura e rigenerazione del parquet."],
    ["Kalēa Elements", "Il materassino Kalēa Vapor Line e i prodotti per la cura del parquet."],
  ],
  en: [
    ["Parquet", "Supply and installation of wood parquet, with technical laminates as an alternative."],
    ["Cladding", "Slatted wood cladding for interior walls and exterior façades."],
    ["Decking", "Wood and composite decking for terraces, gardens and pool surrounds."],
    ["Raised floors", "Modular, accessible systems for terraces, roofs and offices."],
    ["Parquet services", "Sanding, lacquering, oiling and restoration of parquet."],
    ["Kalēa Elements", "The Kalēa Vapor Line underlay and parquet care products."],
  ],
  de: [
    ["Parkett", "Lieferung und Verlegung von Holzparkett, mit technischem Laminat als Alternative."],
    ["Cladding", "Holzverkleidungen mit Leisten für Innenwände und Fassaden."],
    ["Terrassendielen", "Holz- und WPC-Dielen für Terrassen, Gärten und Poolbereiche."],
    ["Doppelböden", "Modulare, zugängliche Systeme für Terrassen, Dächer und Büros."],
    ["Parkett-Service", "Schleifen, Lackieren, Ölen und Sanieren von Parkett."],
    ["Kalēa Elements", "Die Unterlage Kalēa Vapor Line und Pflegeprodukte für Parkett."],
  ],
  fr: [
    ["Parquet", "Fourniture et pose de parquet en bois, avec stratifiés techniques en alternative."],
    ["Cladding", "Bardage bois à lames pour murs intérieurs et façades."],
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

const IndoorOutdoorSection = () => {
  const { language, t } = useTranslation();

  const c = CARDS[language as keyof typeof CARDS] ?? CARDS.it;
  const meta: Omit<Surface, "title" | "description">[] = [
    { link: `/${language}/parquet`, image: cardParquetAmbient, indoor: true },
    { link: `/${language}/cladding`, image: claddingAsset.url, indoor: true, outdoor: true },
    { link: `/${language}/externo`, image: cardExternoAmbient, outdoor: true },
    { link: `/${language}/sopraelevati`, image: sopraelevatiHero, indoor: true, outdoor: true },
    { link: `/${language}/servizi/levigatura-verniciatura-oliatura`, image: serviziImg, indoor: true },
    { link: `/${language}/kalea-elements`, image: elementsImg, indoor: true },
  ];
  const surfaces: Surface[] = meta.map((m, i) => ({ ...m, title: c[i][0], description: c[i][1] }));

  return (
    <section className="relative min-h-screen bg-background flex flex-col justify-center overflow-hidden px-4 md:px-8 lg:px-12 py-10">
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

      {/* 6 Cards Grid - 2x3 */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 max-w-7xl mx-auto w-full">
        {surfaces.map((surface, index) => {
          const cardContent = (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.08 }}
              whileHover={!surface.comingSoon ? { y: -6, boxShadow: "0 16px 48px rgba(0, 0, 0, 0.25)" } : undefined}
              className={`relative group overflow-hidden rounded-2xl min-h-[220px] sm:min-h-[250px] md:min-h-[280px] ${surface.comingSoon ? 'cursor-default' : 'cursor-pointer'}`}
            >
              <img
                src={surface.image}
                alt={surface.title}
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${surface.comingSoon ? 'opacity-50' : 'group-hover:scale-105'}`}
                loading="lazy"
              />
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.65) 100%)" }}
              />

              {/* Coming Soon badge */}
              {surface.comingSoon && (
                <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm text-[10px] md:text-xs font-medium px-3 py-1 rounded-full z-20" style={{ color: "#ffffff" }}>
                  {t('surfaces.comingSoon')}
                </div>
              )}

              <div className="absolute inset-0 z-10 flex flex-col justify-between p-4 md:p-6">
                <div>
                  <div className="mb-2"><UsageBadges indoor={surface.indoor} outdoor={surface.outdoor} tone="dark" showLabel={false} /></div>
                  <h3
                    className="text-base md:text-lg lg:text-xl font-heading font-semibold mb-1.5 tracking-wide whitespace-nowrap truncate"
                    style={{ color: "#ffffff", textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}
                  >
                    {surface.title}
                  </h3>
                  <p
                    className="text-[11px] md:text-sm leading-relaxed line-clamp-3 font-medium"
                    style={{ color: "#ffffff", textShadow: "0 1px 4px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.6)" }}
                  >
                    {surface.description}
                  </p>
                </div>
                {!surface.comingSoon && (
                  <span
                    className="inline-flex items-center gap-2 text-[10px] md:text-xs font-medium transition-all duration-300"
                    style={{ color: "#ffffff", textShadow: "0 1px 3px rgba(0,0,0,0.55)" }}
                  >
                    {t('surfaces.discover')}
                    <ArrowRight size={12} className="transition-transform duration-500 ease-out group-hover:translate-x-1" />
                  </span>
                )}
              </div>
            </motion.div>
          );

          if (surface.comingSoon) {
            return <div key={surface.title}>{cardContent}</div>;
          }

          return (
            <Link key={surface.title} to={surface.link!} className="block">
              {cardContent}
            </Link>
          );
        })}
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
