import { motion } from "framer-motion";
import HeroSection from "@/components/HeroSection";
import { Leaf, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import bgSustainabilityForest from "@/assets/bg-sustainability-forest.jpg";
import { useTranslation } from "@/i18n/useTranslation";
import SEOHead from "@/components/SEOHead";

const SustainabilityImpact = () => {
  const { language } = useTranslation();

  const keyPoints = [
    "Materiale minerale stabile e sicuro",
    "Nessuna emissione nociva per ambienti interni",
    "Riduzione della necessità di sostituzione nel tempo",
    "Minore consumo di risorse a lungo termine",
  ];

  return (
    <div>
      <SEOHead
        title={language === 'it' ? "Impatto Ambientale — Pavimenti Sostenibili | Kalēa®" :
               language === 'en' ? "Environmental Impact — Sustainable Floors | Kalēa®" :
               language === 'de' ? "Umweltauswirkungen — Nachhaltige Böden | Kalēa®" :
               "Impact Environnemental — Sols Durables | Kalēa®"}
        description={language === 'it' ? "L'impatto ambientale dei pavimenti Kalēa®: materiali minerali stabili, nessuna emissione nociva, riduzione del consumo di risorse." :
                     language === 'en' ? "Environmental impact of Kalēa® floors: stable mineral materials, no harmful emissions, reduced resource consumption." :
                     language === 'de' ? "Umweltauswirkungen der Kalēa® Böden: stabile Mineralstoffe, keine schädlichen Emissionen." :
                     "Impact environnemental des sols Kalēa® : matériaux minéraux stables, aucune émission nocive."}
        keywords="pavimenti sostenibili, impatto ambientale pavimenti, pavimenti ecologici, pavimenti senza emissioni, sostenibilità edilizia"
      />
      {/* Hero */}
      <HeroSection
        title="Pavimenti a basso impatto ambientale in ossido di magnesio"
        subtitle="Superfici tecniche progettate per rispettare l'ambiente lungo tutto il ciclo di vita."
        backgroundImage={bgSustainabilityForest}
        ctaPrimary={{ text: "Richiedi informazioni", link: `/${language}/diventa-partner` }}
      />

      {/* Main Content */}
      <section className="relative z-10 section-spacing bg-background">
        <div className="container-custom max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="prose prose-lg max-w-none"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Leaf className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground m-0">
                Un approccio responsabile alle superfici
              </h2>
            </div>

            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              Il pavimento BIOMAG FLOOR® nasce da una visione precisa: creare una superficie ad alte prestazioni che riduca l'impatto ambientale lungo tutto il suo ciclo di vita.
            </p>

            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              L'ossido di magnesio è un materiale minerale stabile, privo di sostanze nocive, progettato per durare nel tempo senza rilasciare composti dannosi nell'ambiente domestico. A differenza di molte alternative tradizionali, BIOMAG FLOOR® non richiede trattamenti chimici aggressivi, né durante la produzione né durante l'utilizzo quotidiano.
            </p>
          </motion.div>

          {/* Key Points */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-12 rounded-2xl p-8 bg-card-surface"
            style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.18)' }}
          >
            <h3 className="text-xl font-heading font-semibold text-white mb-6">
              Punti chiave
            </h3>
            <ul className="space-y-4">
              {keyPoints.map((point, index) => (
                <li key={index} className="flex items-start gap-3 text-white font-medium">
                  <Check className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Closing */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-12 p-8 rounded-2xl bg-card border border-border"
          >
            <p className="text-lg text-foreground leading-relaxed italic">
              Scegliere BIOMAG FLOOR® significa investire in un pavimento che rispetta l'ambiente, migliora la qualità dell'aria indoor e contribuisce a uno stile di vita più consapevole, senza rinunciare all'estetica.
            </p>
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-12 text-center"
          >
            <Link to={`/${language}/biomag-floor`}>
              <Button size="lg" className="gap-2">
                Scopri BIOMAG FLOOR®
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default SustainabilityImpact;
