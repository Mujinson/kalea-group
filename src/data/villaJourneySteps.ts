import imgGrezzo from "@/assets/ceramiche-collections/materia/hero.jpg";
import imgSottofondo from "@/assets/metodo/metodo-5.png.asset.json";
import imgInterni from "@/assets/hypermatt-xl/lifestyle-living.webp";
import imgRivestimenti from "@/assets/ceramiche-interni/hero-interni.jpg";
import imgStrutturaEsterno from "@/assets/ceramiche-esterni/terrazze.jpg";
import imgDecking from "@/assets/externo/lifestyle-pool.webp";
import imgFinito from "@/assets/externo/lifestyle-traditional.webp";
import type { Language } from "@/i18n/translations";

export interface VillaJourneySpec {
  label: string;
  value: string;
}

export interface VillaJourneyLocaleContent {
  title: string;
  description: string;
  specs: [VillaJourneySpec, VillaJourneySpec, VillaJourneySpec];
  ctaLabel: string;
  alt: string;
}

export interface VillaJourneyStep {
  id: string;
  number: string;
  image: string;
  /** Path relative to /:lang (e.g. "/hypermatt") */
  routePath: string;
  isFinal?: boolean;
  locales: Record<Language, VillaJourneyLocaleContent>;
}

export interface VillaJourneyCopy {
  eyebrow: string;
  heading: string;
  subheading: string;
  stepPrefix: string;
  secondaryCta: string;
}

export const VILLA_JOURNEY_COPY: Record<Language, VillaJourneyCopy> = {
  it: {
    eyebrow: "LA CASA SUL GARDA — DAL GREZZO AL FINITO",
    heading: "Sette fasi per trasformare una villa",
    subheading:
      "Dal massetto nudo fino alla terrazza sul lago: scorri ogni lavorazione firmata Kalēa® e scopri come costruiamo interni ed esterni su misura.",
    stepPrefix: "Fase",
    secondaryCta: "Richiedi un sopralluogo",
  },
  en: {
    eyebrow: "THE LAKE GARDA VILLA — FROM SHELL TO FINISH",
    heading: "Seven stages to transform a villa",
    subheading:
      "From bare screed to lakefront terrace: scroll through every Kalēa® stage and see how we build tailored interiors and exteriors.",
    stepPrefix: "Stage",
    secondaryCta: "Book a site visit",
  },
  de: {
    eyebrow: "DIE VILLA AM GARDASEE — VOM ROHBAU ZUM FINISH",
    heading: "Sieben Phasen für eine komplette Villa",
    subheading:
      "Vom rohen Estrich bis zur Seeterrasse: Entdecken Sie jeden Arbeitsschritt von Kalēa® für maßgeschneiderte Innen- und Außenbereiche.",
    stepPrefix: "Phase",
    secondaryCta: "Besichtigung anfragen",
  },
  fr: {
    eyebrow: "LA VILLA SUR LE LAC DE GARDE — DU BRUT AU FINI",
    heading: "Sept étapes pour transformer une villa",
    subheading:
      "De la chape nue à la terrasse face au lac : parcourez chaque étape Kalēa® pour des intérieurs et extérieurs sur mesure.",
    stepPrefix: "Étape",
    secondaryCta: "Demander une visite",
  },
};

export const VILLA_JOURNEY_STEPS: VillaJourneyStep[] = [
  {
    id: "il-grezzo",
    number: "01",
    image: imgGrezzo,
    routePath: "/servizi/fornitura-e-posa",
    locales: {
      it: {
        title: "Il grezzo",
        description:
          "Ogni casa parte da qui: involucro chiuso, massetto a vista, pareti grezze e terrazza in cemento pronti per il rilievo tecnico.",
        specs: [
          { label: "Rilievo", value: "Laser & quote" },
          { label: "Durata", value: "1 giorno" },
          { label: "Focus", value: "Massetto e quote" },
        ],
        ctaLabel: "Scopri fornitura e posa",
        alt: "Ambiente architettonico grezzo con superfici cementizie pronte alla posa",
      },
      en: {
        title: "The raw shell",
        description:
          "Every home begins here: closed structure, exposed screed, bare walls and concrete terrace ready for technical survey.",
        specs: [
          { label: "Survey", value: "Laser & levels" },
          { label: "Duration", value: "1 day" },
          { label: "Focus", value: "Screed & heights" },
        ],
        ctaLabel: "Explore turnkey service",
        alt: "Raw architectural interior with bare cement surfaces ready for installation",
      },
      de: {
        title: "Der Rohbau",
        description:
          "Jedes Haus beginnt hier: geschlossene Hülle, sichtbarer Estrich, rohe Wände und Betonterrasse bereit für das Aufmaß.",
        specs: [
          { label: "Aufmaß", value: "Laser & Höhen" },
          { label: "Dauer", value: "1 Tag" },
          { label: "Fokus", value: "Estrich & Ebenen" },
        ],
        ctaLabel: "Lieferung & Verlegung entdecken",
        alt: "Architektonischer Rohbau mit offenen Zementflächen vor der Verlegung",
      },
      fr: {
        title: "Le gros œuvre",
        description:
          "Chaque maison commence ici : enveloppe close, chape apparente, murs bruts et terrasse en béton prêts pour le relevé technique.",
        specs: [
          { label: "Relevé", value: "Laser & niveaux" },
          { label: "Durée", value: "1 jour" },
          { label: "Focus", value: "Chape et cotes" },
        ],
        ctaLabel: "Découvrir fourniture et pose",
        alt: "Espace architectural brut avec surfaces en béton prêtes pour la pose",
      },
    },
  },
  {
    id: "preparazione-sottofondi",
    number: "02",
    image: imgSottofondo.url,
    routePath: "/servizi/fornitura-e-posa",
    locales: {
      it: {
        title: "Preparazione e sottofondi",
        description:
          "Controllo igrometrico, primer, livellamento e posa dei materassini acustici Kalēa® base per garantire planarità e durata nel tempo.",
        specs: [
          { label: "Controllo", value: "Umidità CM%" },
          { label: "Resa", value: "120 mq/giorno" },
          { label: "Sistema", value: "Kalēa® Base" },
        ],
        ctaLabel: "Vedi il processo di posa",
        alt: "Preparazione tecnica del sottofondo e materassino prima della pavimentazione",
      },
      en: {
        title: "Subfloor preparation",
        description:
          "Moisture testing, priming, self-leveling and acoustic underlayment to ensure lasting flatness and acoustic comfort.",
        specs: [
          { label: "Testing", value: "CM% moisture" },
          { label: "Output", value: "120 sqm/day" },
          { label: "System", value: "Kalēa® Base" },
        ],
        ctaLabel: "View installation workflow",
        alt: "Technical subfloor leveling and underlayment preparation prior to flooring",
      },
      de: {
        title: "Untergrund & Vorbereitung",
        description:
          "Feuchtigkeitsmessung, Grundierung, Ausgleichsmasse und Trittschalldämmung für dauerhafte Ebenheit und Akustik.",
        specs: [
          { label: "Prüfung", value: "CM-Messung" },
          { label: "Leistung", value: "120 m²/Tag" },
          { label: "System", value: "Kalēa® Base" },
        ],
        ctaLabel: "Verlegeprozess ansehen",
        alt: "Technische Untergrundvorbereitung und Dämmunterlage vor der Verlegung",
      },
      fr: {
        title: "Préparation des supports",
        description:
          "Contrôle hygrométrique, primaire, ragréage et sous-couches acoustiques pour garantir planéité et pérennité.",
        specs: [
          { label: "Contrôle", value: "Humidité CM%" },
          { label: "Rendement", value: "120 m²/jour" },
          { label: "Système", value: "Kalēa® Base" },
        ],
        ctaLabel: "Voir le protocole de pose",
        alt: "Préparation technique du support et sous-couche avant la pose du sol",
      },
    },
  },
  {
    id: "pavimentazioni-interne",
    number: "03",
    image: imgInterni,
    routePath: "/hypermatt",
    locales: {
      it: {
        title: "Pavimentazioni interne",
        description:
          "Posa di Hypermatt e parquet con incastro Välinge 5G: il soggiorno prende vita con venature calde e superfici ultra-opache continue.",
        specs: [
          { label: "Incastro", value: "Välinge 5G" },
          { label: "Resa", value: "70–90 mq/giorno" },
          { label: "Collezione", value: "Hypermatt / Parquet" },
        ],
        ctaLabel: "Esplora Hypermatt",
        alt: "Soggiorno rivestito con pavimentazione interna effetto rovere caldo Hypermatt",
      },
      en: {
        title: "Interior flooring",
        description:
          "Hypermatt and parquet installation with Välinge 5G locking: the living area fills with warm oak grain and seamless ultra-matte continuity.",
        specs: [
          { label: "Locking", value: "Välinge 5G" },
          { label: "Output", value: "70–90 sqm/day" },
          { label: "Collection", value: "Hypermatt / Parquet" },
        ],
        ctaLabel: "Explore Hypermatt",
        alt: "Living room finished with warm oak Hypermatt interior flooring",
      },
      de: {
        title: "Innenböden",
        description:
          "Verlegung von Hypermatt und Parkett mit Välinge 5G Klicksystem: warme Holzoptik und fugenlose, ultramatte Oberflächen.",
        specs: [
          { label: "System", value: "Välinge 5G" },
          { label: "Leistung", value: "70–90 m²/Tag" },
          { label: "Kollektion", value: "Hypermatt / Parkett" },
        ],
        ctaLabel: "Hypermatt entdecken",
        alt: "Wohnzimmer mit warmem Hypermatt-Innenboden in Eichenoptik",
      },
      fr: {
        title: "Sols intérieurs",
        description:
          "Pose d'Hypermatt et parquet avec assemblage Välinge 5G : le séjour s'habille d'un chêne chaleureux aux surfaces ultra-mates.",
        specs: [
          { label: "Assemblage", value: "Välinge 5G" },
          { label: "Rendement", value: "70–90 m²/jour" },
          { label: "Collection", value: "Hypermatt / Parquet" },
        ],
        ctaLabel: "Découvrir Hypermatt",
        alt: "Séjour habillé d'un revêtement de sol intérieur Hypermatt chêne chaud",
      },
    },
  },
  {
    id: "rivestimenti-e-bagni",
    number: "04",
    image: imgRivestimenti,
    routePath: "/ceramiche-interni",
    locales: {
      it: {
        title: "Rivestimenti e bagni",
        description:
          "Pareti e ambienti umidi rivestiti con la selezione esclusiva di ceramiche Kalēa® e pannelli Biowall, con tagli a misura e fughe minime.",
        specs: [
          { label: "Materiale", value: "Ceramiche Kalēa®" },
          { label: "Tempi", value: "3–5 giorni" },
          { label: "Finitura", value: "Waterproof" },
        ],
        ctaLabel: "Scopri le ceramiche interni",
        alt: "Rivestimenti ceramici e pareti d'interni della selezione esclusiva Kalēa",
      },
      en: {
        title: "Wall coverings & bathrooms",
        description:
          "Walls and wet areas clad with the exclusive Kalēa® ceramic selection and Biowall panels, precision-cut with minimal grout lines.",
        specs: [
          { label: "Material", value: "Kalēa® Ceramics" },
          { label: "Timeline", value: "3–5 days" },
          { label: "Finish", value: "Waterproof" },
        ],
        ctaLabel: "Explore interior ceramics",
        alt: "Interior ceramic wall cladding from the exclusive Kalēa selection",
      },
      de: {
        title: "Wandverkleidungen & Bäder",
        description:
          "Wände und Nassbereiche mit der exklusiven Kalēa® Keramikauswahl und Biowall-Paneelen, präzise zugeschnitten mit minimalen Fugen.",
        specs: [
          { label: "Material", value: "Kalēa® Keramik" },
          { label: "Dauer", value: "3–5 Tage" },
          { label: "Schutz", value: "Wasserfest" },
        ],
        ctaLabel: "Innenkeramik entdecken",
        alt: "Wandverkleidungen aus der exklusiven Kalēa Keramikauswahl",
      },
      fr: {
        title: "Revêtements muraux & bains",
        description:
          "Murs et pièces d'eau habillés par la sélection exclusive de céramiques Kalēa® et panneaux Biowall, coupes sur mesure et joints fins.",
        specs: [
          { label: "Matériau", value: "Céramiques Kalēa®" },
          { label: "Délai", value: "3–5 jours" },
          { label: "Finition", value: "Étanche" },
        ],
        ctaLabel: "Découvrir les céramiques",
        alt: "Revêtements muraux céramiques de la sélection exclusive Kalēa",
      },
    },
  },
  {
    id: "struttura-decking-esterno",
    number: "05",
    image: imgStrutturaEsterno,
    routePath: "/sopraelevati",
    locales: {
      it: {
        title: "Esterno — struttura del decking",
        description:
          "Sulla terrazza in cemento nascono piedini regolabili, guaine di drenaggio e sottostruttura a magatelli: così si costruisce un esterno che non si muove.",
        specs: [
          { label: "Struttura", value: "Magatelli & piedini" },
          { label: "Drenaggio", value: "Ispezionabile" },
          { label: "Quota", value: "Filo soglia" },
        ],
        ctaLabel: "Scopri i sistemi sopraelevati",
        alt: "Sistema di pavimentazione sopraelevata con struttura portante e supporti regolabili",
      },
      en: {
        title: "Exterior — decking substructure",
        description:
          "Adjustable pedestals, drainage membranes and joist framing rise over the concrete terrace: the hidden engineering behind a stable deck.",
        specs: [
          { label: "Frame", value: "Joists & pedestals" },
          { label: "Drainage", value: "Inspectable" },
          { label: "Level", value: "Flush threshold" },
        ],
        ctaLabel: "Explore raised systems",
        alt: "Raised exterior flooring substructure with adjustable pedestals and joists",
      },
      de: {
        title: "Außenbereich — Unterkonstruktion",
        description:
          "Auf der Betonterrasse entstehen verstellbare Stelzlager, Drainageschichten und Tragprofile: die unsichtbare Basis für dauerhafte Stabilität.",
        specs: [
          { label: "Aufbau", value: "Profile & Lager" },
          { label: "Drainage", value: "Revisionsfähig" },
          { label: "Niveau", value: "Schwellenlos" },
        ],
        ctaLabel: "Stelzlager-Systeme ansehen",
        alt: "Aufgeständerte Terrassen-Unterkonstruktion mit verstellbaren Lagern",
      },
      fr: {
        title: "Extérieur — structure du decking",
        description:
          "Sur la terrasse en béton se montent plots réglables, drainage et lambourdes : la structure invisible qui assure la stabilité de l'extérieur.",
        specs: [
          { label: "Structure", value: "Lambourdes & plots" },
          { label: "Drainage", value: "Visitables" },
          { label: "Niveau", value: "Affleurant" },
        ],
        ctaLabel: "Découvrir les sols surélevés",
        alt: "Structure porteuse de terrasse extérieure sur plots réglables et lambourdes",
      },
    },
  },
  {
    id: "posa-decking-facciata",
    number: "06",
    image: imgDecking,
    routePath: "/externo",
    locales: {
      it: {
        title: "Posa decking e facciata a doghe",
        description:
          "Le doghe Externo rivestono terrazza, bordo piscina e pareti esterne in legno con fissaggi a scomparsa e continuità cromatica.",
        specs: [
          { label: "Linea", value: "Externo" },
          { label: "Resa", value: "35–50 mq/giorno" },
          { label: "Fissaggio", value: "Clip a scomparsa" },
        ],
        ctaLabel: "Esplora Externo",
        alt: "Decking in legno Externo posato a bordo piscina e terrazza esterna",
      },
      en: {
        title: "Decking & timber cladding",
        description:
          "Externo planks clad terrace, poolside and vertical slatted facades with concealed clips and seamless architectural continuity.",
        specs: [
          { label: "Line", value: "Externo" },
          { label: "Output", value: "35–50 sqm/day" },
          { label: "Fixing", value: "Concealed clips" },
        ],
        ctaLabel: "Explore Externo",
        alt: "Externo wooden decking installed around an outdoor pool terrace",
      },
      de: {
        title: "Decking & Holzfassade",
        description:
          "Externo-Dielen bekleiden Terrasse, Poolrand und vertikale Holzfassaden mit verdeckten Clips und durchgängiger Optik.",
        specs: [
          { label: "Linie", value: "Externo" },
          { label: "Leistung", value: "35–50 m²/Tag" },
          { label: "Befestigung", value: "Verdeckte Clips" },
        ],
        ctaLabel: "Externo entdecken",
        alt: "Externo Holzdecking verlegt an Poolrand und Außenterrasse",
      },
      fr: {
        title: "Pose decking et façade bois",
        description:
          "Les lames Externo habillent terrasse, bord de piscine et façades à claire-voie avec fixations invisibles et continuité esthétique.",
        specs: [
          { label: "Gamme", value: "Externo" },
          { label: "Rendement", value: "35–50 m²/jour" },
          { label: "Fixation", value: "Clips invisibles" },
        ],
        ctaLabel: "Découvrir Externo",
        alt: "Terrasse et plage de piscine en lames bois Externo",
      },
    },
  },
  {
    id: "il-finito",
    number: "07",
    image: imgFinito,
    routePath: "/preventivo-online",
    isFinal: true,
    locales: {
      it: {
        title: "Il finito",
        description:
          "La villa sul Lago di Garda è consegnata: interni ed esterni dialogano in un unico sistema di superfici progettato e posato da Kalēa®.",
        specs: [
          { label: "Formula", value: "Chiavi in mano" },
          { label: "Referente", value: "Unico partner" },
          { label: "Garanzia", value: "Posa certificata" },
        ],
        ctaLabel: "Preventivo online",
        alt: "Terrazza esterna finita e arredata con pavimentazione in legno Externo",
      },
      en: {
        title: "The finished villa",
        description:
          "The Lake Garda villa is complete: interiors and exteriors flow together in a single surface system engineered and installed by Kalēa®.",
        specs: [
          { label: "Formula", value: "Turnkey delivery" },
          { label: "Partner", value: "Single point" },
          { label: "Warranty", value: "Certified install" },
        ],
        ctaLabel: "Online quote",
        alt: "Finished and furnished outdoor terrace with Externo wooden decking",
      },
      de: {
        title: "Die fertige Villa",
        description:
          "Die Villa am Gardasee ist übergeben: Innen- und Außenräume verbinden sich zu einem durchgängigen Oberflächensystem von Kalēa®.",
        specs: [
          { label: "Formel", value: "Schlüsselfertig" },
          { label: "Partner", value: "Ein Ansprechpartner" },
          { label: "Garantie", value: "Zertifizierte Verlegung" },
        ],
        ctaLabel: "Online-Angebot",
        alt: "Fertiggestellte und möblierte Außenterrasse mit Externo Holzdecking",
      },
      fr: {
        title: "La villa achevée",
        description:
          "La villa sur le lac de Garde est livrée : intérieurs et extérieurs dialoguent dans un système de surfaces conçu et posé par Kalēa®.",
        specs: [
          { label: "Formule", value: "Clé en main" },
          { label: "Partenaire", value: "Interlocuteur unique" },
          { label: "Garantie", value: "Pose certifiée" },
        ],
        ctaLabel: "Devis en ligne",
        alt: "Terrasse extérieure achevée et aménagée avec decking bois Externo",
      },
    },
  },
];