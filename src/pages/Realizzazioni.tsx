import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PageHero, ManifestoText, FinalCTA } from "@/components/kit";
import { realizzazioniCopy } from "@/i18n/pages/realizzazioni";
import { useTranslation } from "@/i18n/useTranslation";
import SEOHead from "@/components/SEOHead";

// Realizzazioni images
import bagnoAurora from "@/assets/realizzazione-bagno-aurora.webp";
import bagnoSilven from "@/assets/realizzazione-bagno-silven-v2.webp";
import hotelCorteccia from "@/assets/realizzazione-hotel-corteccia.webp";
import hotelTerram from "@/assets/realizzazione-hotel-terram.webp";
import cucinaSabbia from "@/assets/realizzazione-cucina-sabbia.webp";
import cucinaPerla from "@/assets/realizzazione-cucina-perla.webp";
import ufficioSilven from "@/assets/realizzazione-ufficio-silven.webp";
import ufficioPerla from "@/assets/realizzazione-ufficio-perla-v2.webp";
import soggiornoTerram from "@/assets/realizzazione-soggiorno-terram.webp";
import villaNordica from "@/assets/realizzazione-villa-nordica-kalea.webp";
import negozioVelora from "@/assets/realizzazione-negozio-velora.webp";
import retailSabbia from "@/assets/realizzazione-retail-sabbia-v2.webp";
import soggiornoKalea from "@/assets/realizzazione-soggiorno-kalea.webp";
import cameraPerla from "@/assets/realizzazione-camera-perla.webp";
import cameraAurora from "@/assets/realizzazione-camera-aurora.webp";
import ristoranteCorteccia from "@/assets/realizzazione-ristorante-corteccia-v2.webp";
import clinicaSilven from "@/assets/realizzazione-clinica-silven.webp";
import wineBarTerram from "@/assets/realizzazione-wine-bar-terram-v2.webp";

interface Project {
  id: string;
  image: string;
  category: string;
  color: string;
  title: string;
  location: string;
}

const projects: Project[] = [
  // Soggiorni
  {
    id: "1",
    image: villaNordica,
    category: "Soggiorno",
    color: "Aurora",
    title: "Villa Nordica",
    location: "Copenhagen, Danimarca"
  },
  {
    id: "2",
    image: soggiornoTerram,
    category: "Soggiorno",
    color: "Terram",
    title: "Living Room Hygge",
    location: "Stoccolma, Svezia"
  },
  {
    id: "18",
    image: soggiornoKalea,
    category: "Soggiorno",
    color: "Perla",
    title: "Residenza Serena",
    location: "Helsinki, Finlandia"
  },
  
  // Bagni
  {
    id: "3",
    image: bagnoAurora,
    category: "Bagno",
    color: "Aurora",
    title: "Suite Spa Privata",
    location: "Milano, Italia"
  },
  {
    id: "4",
    image: bagnoSilven,
    category: "Bagno",
    color: "Silven",
    title: "Bagno Contemporaneo",
    location: "Londra, UK"
  },
  
  // Cucine
  {
    id: "5",
    image: cucinaSabbia,
    category: "Cucina",
    color: "Sabbia",
    title: "Cucina Mediterranea",
    location: "Zurigo, Svizzera"
  },
  {
    id: "6",
    image: cucinaPerla,
    category: "Cucina",
    color: "Perla",
    title: "Cucina Luminosa",
    location: "Amsterdam, Paesi Bassi"
  },
  
  // Camere
  {
    id: "7",
    image: cameraPerla,
    category: "Camera",
    color: "Perla",
    title: "Master Bedroom Suite",
    location: "Vienna, Austria"
  },
  {
    id: "8",
    image: cameraAurora,
    category: "Camera",
    color: "Aurora",
    title: "Camera Scandinava",
    location: "Oslo, Norvegia"
  },
  
  // Hotel
  {
    id: "9",
    image: hotelCorteccia,
    category: "Hotel",
    color: "Corteccia",
    title: "Boutique Hotel Suite",
    location: "Firenze, Italia"
  },
  {
    id: "10",
    image: hotelTerram,
    category: "Hotel",
    color: "Terram",
    title: "Grand Hotel Lobby",
    location: "Roma, Italia"
  },
  
  // Uffici
  {
    id: "11",
    image: ufficioSilven,
    category: "Ufficio",
    color: "Silven",
    title: "Headquarters Corporate",
    location: "Monaco, Germania"
  },
  {
    id: "12",
    image: ufficioPerla,
    category: "Ufficio",
    color: "Perla",
    title: "Tech Startup Office",
    location: "Berlino, Germania"
  },
  
  // Retail
  {
    id: "13",
    image: negozioVelora,
    category: "Retail",
    color: "Velora",
    title: "Fashion Boutique",
    location: "Parigi, Francia"
  },
  {
    id: "14",
    image: retailSabbia,
    category: "Retail",
    color: "Sabbia",
    title: "Luxury Department Store",
    location: "Madrid, Spagna"
  },
  
  // Hospitality
  {
    id: "15",
    image: ristoranteCorteccia,
    category: "Hotel",
    color: "Corteccia",
    title: "Ristorante Gourmet",
    location: "Barcellona, Spagna"
  },
  {
    id: "16",
    image: wineBarTerram,
    category: "Hotel",
    color: "Terram",
    title: "Wine Bar d'Autore",
    location: "Bordeaux, Francia"
  },
  {
    id: "17",
    image: clinicaSilven,
    category: "Ufficio",
    color: "Silven",
    title: "Clinica Dentale Premium",
    location: "Ginevra, Svizzera"
  }
];

const categoryKeys = ["all", "livingRoom", "bathroom", "kitchen", "bedroom", "hotel", "office", "retail"] as const;
const categoryOf: Record<string, string> = { livingRoom: "Soggiorno", bathroom: "Bagno", kitchen: "Cucina", bedroom: "Camera", hotel: "Hotel", office: "Ufficio", retail: "Retail" };
const keyOf = (category: string) => Object.keys(categoryOf).find((k) => categoryOf[k] === category) ?? "all";

const Realizzazioni = () => {
  const { t, language } = useTranslation();
  const c = realizzazioniCopy(language);
  const reduce = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const filteredProjects = activeCategory === "all" ? projects : projects.filter((p) => p.category === categoryOf[activeCategory]);
  const label = (key: string) => t(`realizzazioni.categories.${key}`) as string;

  return (
    <main className="bg-background">
      <SEOHead
        title={language === 'it' ? "Realizzazioni — Progetti e superfici Kalēa®" :
               language === 'en' ? "Projects — Surfaces by Kalēa®" :
               language === 'de' ? "Projekte — Oberflächen von Kalēa®" :
               "Réalisations — Surfaces Kalēa®"}
        description={language === 'it' ? "Galleria di realizzazioni Kalēa®: residenze, hotel, ristoranti, uffici e negozi. Scopri gli ambienti e richiedi un sopralluogo." :
                     language === 'en' ? "Gallery of Kalēa® projects: homes, hotels, restaurants, offices and shops." :
                     language === 'de' ? "Galerie der Kalēa® Projekte: Wohnungen, Hotels, Restaurants, Büros und Geschäfte." :
                     "Galerie des réalisations Kalēa® : maisons, hôtels, restaurants, bureaux et boutiques."}
        keywords="realizzazioni pavimenti, progetti parquet, posa pavimenti, pavimenti hotel, pavimenti ristorante, pavimenti ufficio, pavimenti negozio"
      />
      <PageHero
        eyebrow={c.eyebrow} title={c.title} titleSize="long" subtitle={t('realizzazioni.heroSubtitle') as string}
        image={villaNordica} imageAlt={c.heroAlt} nextId="progetti"
        primary={{ text: c.primary, link: "#progetti" }}
        secondary={{ text: c.secondary, link: `/${language}/sopralluogo` }}
      />

      <ManifestoText eyebrow={c.manifestoLabel} text={t('realizzazioni.sectionSubtitle') as string} />

      <section id="progetti" className="scroll-mt-20 bg-background px-6 pb-24 md:px-12 md:pb-36">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col gap-6 border-t border-foreground/15 pt-8 md:mb-14 md:flex-row md:items-end md:justify-between">
            <h2 className="font-heading text-[clamp(2rem,4.5vw,3.5rem)] font-light leading-[1.05] text-foreground">{t('realizzazioni.sectionTitle') as string}</h2>
            <p className="text-sm tabular-nums text-foreground/60" aria-live="polite">{String(filteredProjects.length).padStart(2, "0")} {c.projects}</p>
          </div>

          <div role="group" aria-label={c.filter} className="kit-no-scrollbar -mx-6 mb-12 flex gap-2 overflow-x-auto px-6 md:mx-0 md:flex-wrap md:px-0">
            {categoryKeys.map((key) => (
              <button
                key={key} type="button" aria-pressed={activeCategory === key} onClick={() => setActiveCategory(key)}
                className={`shrink-0 rounded-full border px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kalea-tan ${activeCategory === key ? "border-foreground bg-foreground text-background" : "border-foreground/25 text-foreground hover:border-foreground"}`}
              >
                {label(key)}
              </button>
            ))}
          </div>

          {/* Pictures keep their own proportions, like a printed portfolio. */}
          <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 lg:gap-8">
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredProjects.map((project, index) => (
                <motion.figure
                  key={project.id}
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  {...(reduce ? {} : { exit: { opacity: 0 } })}
                  transition={{ duration: 0.6, delay: Math.min(index, 6) * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  className="group mb-10 break-inside-avoid"
                >
                  <div className="overflow-hidden rounded-[24px] bg-foreground/5">
                    <img
                      src={project.image} alt={`${project.title}, ${label(keyOf(project.category))}`} loading="lazy" decoding="async"
                      className="h-auto w-full transition-transform duration-[1400ms] ease-out group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
                    />
                  </div>
                  <figcaption className="mt-4 flex items-baseline gap-4">
                    <span aria-hidden className="text-xs tabular-nums text-foreground/50">{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <h3 className="font-heading text-xl font-light text-foreground md:text-2xl">{project.title}</h3>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-foreground/60">{label(keyOf(project.category))} · {project.location}</p>
                    </div>
                  </figcaption>
                </motion.figure>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <FinalCTA
        image={soggiornoTerram} title={t('realizzazioni.cta.title') as string} text={t('realizzazioni.cta.subtitle') as string}
        primary={{ text: t('realizzazioni.cta.button') as string, link: `/${language}/contatti` }}
      />
    </main>
  );
};

export default Realizzazioni;
