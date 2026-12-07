import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useTranslation } from "@/i18n/useTranslation";
import SEOHead from "@/components/SEOHead";
import AnimatedTitle from "@/components/AnimatedTitle";
import UsageBadges from "@/components/site/UsageBadges";
import hero from "@/assets/product-kalea-elements.png";
import vapor from "@/assets/underlay-hydro-vapor.jpg";
import care from "@/assets/card-parquet-ambient.jpg";

const T = {
  it: {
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
      <section className="relative h-[60vh] min-h-[420px] w-full overflow-hidden">
        <img src={hero} alt="Kalēa Elements" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/70" />
        <div className="relative z-10 h-full container-custom flex flex-col justify-end pb-16 md:pb-24">
          <AnimatedTitle text="Kalēa Elements" className="text-4xl md:text-6xl lg:text-7xl text-kalea-tan font-bold tracking-tight mb-4 whitespace-nowrap" />
          <p className="text-base md:text-lg text-kalea-cream/80 font-light max-w-2xl mb-5">{t.sub}</p>
          <UsageBadges indoor tone="dark" />
        </div>
      </section>
      <section className="py-16 md:py-24 px-4 md:px-8 lg:px-12">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-6">
          {t.items.map((it, i) => (
            <motion.div key={it.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.1 }}
              className="rounded-2xl overflow-hidden bg-card border">
              <div className="relative">
                <img src={imgs[i]} alt={it.name} loading="lazy" className="w-full aspect-[16/10] object-cover" />
                <span className="absolute top-3 right-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium">{t.soon}</span>
              </div>
              <div className="p-6">
                <h2 className="text-2xl font-heading font-semibold mb-3 whitespace-nowrap">{it.name}</h2>
                <p className="text-foreground/70 font-light leading-relaxed mb-5">{it.text}</p>
                <Link to={`/${language}/contatti`} className="text-sm font-medium underline underline-offset-4">{t.info}</Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default KaleaElements;
