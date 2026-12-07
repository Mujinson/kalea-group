import type { Language } from "@/i18n/translations";

export const VILLA_SCROLL_FRAME_COUNT = 90;

export const getVillaScrollFrameUrl = (index: number): string => {
  const clamped = Math.max(0, Math.min(VILLA_SCROLL_FRAME_COUNT - 1, index));
  return `/villa-scroll/frame-${String(clamped + 1).padStart(3, "0")}.webp`;
};

export type FloorplanZone = "shell" | "substructure" | "decking" | "interior" | "cladding" | "complete";

export interface VillaJourneyLocaleContent {
  shortLabel: string;
  title: string;
  description: string;
  ctaLabel: string;
}

export interface VillaJourneyStep {
  id: string;
  number: string;
  /** Normalized scroll range [start, end] within 0..1 */
  start: number;
  end: number;
  /** Target scroll progress when clicking this stage dot */
  anchor: number;
  zone: FloorplanZone;
  /** Only destinations represented by the current homepage cards. */
  routePath: string;
  isFinal?: boolean;
  locales: Record<Language, VillaJourneyLocaleContent>;
}

export interface VillaJourneyCopy {
  scrollHint: string;
  phaseLabel: string;
  progressLabel: string;
  stageLabel: string;
  planCaption: string;
  ariaSectionLabel: string;
}

export const VILLA_JOURNEY_COPY: Record<Language, VillaJourneyCopy> = {
  it: {
    scrollHint: "Scorri per seguire le lavorazioni",
    phaseLabel: "Fase",
    progressLabel: "Completamento",
    stageLabel: "Lavorazione",
    planCaption: "VILLA GARDA · PIANTA PIANO TERRA",
    ariaSectionLabel: "Percorso interattivo dalla casa grezza alla posa di parquet, decking, sopraelevati e cladding & ceiling",
  },
  en: {
    scrollHint: "Scroll through each stage",
    phaseLabel: "Phase",
    progressLabel: "Complete",
    stageLabel: "Stage",
    planCaption: "GARDA VILLA · GROUND FLOOR PLAN",
    ariaSectionLabel: "Interactive journey from raw shell to parquet, decking, raised floors and cladding & ceiling installation",
  },
  de: {
    scrollHint: "Durch die Arbeitsschritte scrollen",
    phaseLabel: "Phase",
    progressLabel: "Fortschritt",
    stageLabel: "Abschnitt",
    planCaption: "VILLA GARDA · GRUNDRISS EG",
    ariaSectionLabel: "Interaktiver Weg vom Rohbau bis zur Verlegung von Parkett, Terrassendielen, Doppelböden und Cladding & Ceiling",
  },
  fr: {
    scrollHint: "Faites défiler les étapes du chantier",
    phaseLabel: "Phase",
    progressLabel: "Avancement",
    stageLabel: "Étape",
    planCaption: "VILLA GARDE · PLAN REZ-DE-CHAUSSÉE",
    ariaSectionLabel: "Parcours interactif du gros œuvre à la pose de parquet, decking, planchers surélevés et cladding & ceiling",
  },
};

export const VILLA_JOURNEY_STEPS: VillaJourneyStep[] = [
  {
    id: "il-grezzo",
    number: "01",
    start: 0,
    end: 1 / 9,
    anchor: 0.02,
    zone: "shell",
    routePath: "/servizi/levigatura-verniciatura-oliatura",
    locales: {
      it: {
        shortLabel: "Il grezzo",
        title: "Ogni casa inizia dal grezzo.",
        description: "Massetto a vista, pareti da completare e ambienti vuoti: rilievo, misure e controlli vengono prima di ogni posa.",
        ctaLabel: "Scopri i servizi parquet",
      },
      en: {
        shortLabel: "Raw shell",
        title: "Every home starts raw.",
        description: "Exposed screed, unfinished walls and empty rooms: survey, measurements and checks come before every installation.",
        ctaLabel: "Explore parquet services",
      },
      de: {
        shortLabel: "Rohbau",
        title: "Jedes Haus beginnt im Rohbau.",
        description: "Sichtbarer Estrich, unbearbeitete Wände und leere Räume: Aufmaß und Prüfungen stehen vor jeder Verlegung.",
        ctaLabel: "Parkett-Service entdecken",
      },
      fr: {
        shortLabel: "Gros œuvre",
        title: "Tout commence au brut.",
        description: "Chape apparente, murs à finir et pièces vides : relevés, mesures et contrôles précèdent chaque pose.",
        ctaLabel: "Découvrir les services parquet",
      },
    },
  },
  {
    id: "preparazione-fondo",
    number: "02",
    start: 1 / 9,
    end: 2 / 9,
    anchor: 0.13,
    zone: "interior",
    routePath: "/kalea-elements",
    locales: {
      it: {
        shortLabel: "Preparazione del fondo",
        title: "Prima il fondo, poi il parquet.",
        description: "Controlliamo planarità e umidità, prepariamo il supporto e stendiamo il materassino più adatto al progetto.",
        ctaLabel: "Scopri Kalēa Elements",
      },
      en: {
        shortLabel: "Subfloor preparation",
        title: "First the base, then the parquet.",
        description: "We check flatness and moisture, prepare the substrate and roll out the underlay best suited to the project.",
        ctaLabel: "Discover Kalēa Elements",
      },
      de: {
        shortLabel: "Untergrund vorbereiten",
        title: "Zuerst der Untergrund, dann das Parkett.",
        description: "Wir prüfen Ebenheit und Feuchte, bereiten den Untergrund vor und verlegen die passende Unterlage.",
        ctaLabel: "Kalēa Elements entdecken",
      },
      fr: {
        shortLabel: "Préparation du support",
        title: "D’abord le support, puis le parquet.",
        description: "Nous contrôlons planéité et humidité, préparons le support et déroulons la sous-couche adaptée au projet.",
        ctaLabel: "Découvrir Kalēa Elements",
      },
    },
  },
  {
    id: "posa-parquet",
    number: "03",
    start: 2 / 9,
    end: 3 / 9,
    anchor: 0.24,
    zone: "interior",
    routePath: "/parquet",
    locales: {
      it: {
        shortLabel: "Posa del parquet",
        title: "Il parquet prende forma, doga dopo doga.",
        description: "Allineiamo la prima fila e proseguiamo con giunti regolari, direzione di posa coerente e venature in continuità.",
        ctaLabel: "Esplora il parquet",
      },
      en: {
        shortLabel: "Parquet installation",
        title: "Parquet takes shape, board by board.",
        description: "We align the first row and continue with regular joints, a consistent laying direction and continuous wood grain.",
        ctaLabel: "Explore parquet",
      },
      de: {
        shortLabel: "Parkett verlegen",
        title: "Parkett entsteht, Diele für Diele.",
        description: "Wir richten die erste Reihe aus und arbeiten mit gleichmäßigen Fugen, klarer Verlegerichtung und stimmiger Maserung.",
        ctaLabel: "Parkett entdecken",
      },
      fr: {
        shortLabel: "Pose du parquet",
        title: "Le parquet prend forme, lame après lame.",
        description: "Nous alignons la première rangée puis poursuivons avec des joints réguliers, un sens de pose cohérent et des veinures continues.",
        ctaLabel: "Explorer le parquet",
      },
    },
  },
  {
    id: "tagli-e-finiture",
    number: "04",
    start: 3 / 9,
    end: 4 / 9,
    anchor: 0.35,
    zone: "interior",
    routePath: "/servizi/levigatura-verniciatura-oliatura",
    locales: {
      it: {
        shortLabel: "Tagli e finiture",
        title: "Precisione lungo ogni bordo.",
        description: "Tagli a misura, giunti di dilatazione, battiscopa e controlli finali completano la posa senza lasciare dettagli aperti.",
        ctaLabel: "Scopri le finiture parquet",
      },
      en: {
        shortLabel: "Cuts and finishing",
        title: "Precision along every edge.",
        description: "Measured cuts, expansion gaps, skirting and final checks complete the installation with every detail resolved.",
        ctaLabel: "Explore parquet finishing",
      },
      de: {
        shortLabel: "Zuschnitt & Finish",
        title: "Präzision an jeder Kante.",
        description: "Passgenaue Zuschnitte, Dehnungsfugen, Sockelleisten und Endkontrolle schließen die Verlegung sauber ab.",
        ctaLabel: "Parkett-Finish entdecken",
      },
      fr: {
        shortLabel: "Coupes et finitions",
        title: "La précision jusqu’à chaque bord.",
        description: "Coupes sur mesure, joints de dilatation, plinthes et contrôles finaux achèvent la pose dans les moindres détails.",
        ctaLabel: "Découvrir les finitions parquet",
      },
    },
  },
  {
    id: "interni-completi",
    number: "05",
    start: 4 / 9,
    end: 5 / 9,
    anchor: 0.46,
    zone: "interior",
    routePath: "/parquet",
    locales: {
      it: {
        shortLabel: "Interni completi",
        title: "Interni caldi, superfici continue.",
        description: "Il parquet unisce gli ambienti con il calore naturale del legno e una posa curata dal fondo all’ultima finitura.",
        ctaLabel: "Esplora le collezioni parquet",
      },
      en: {
        shortLabel: "Finished interiors",
        title: "Warm interiors, continuous surfaces.",
        description: "Parquet connects every room with the natural warmth of wood and careful installation from substrate to final finish.",
        ctaLabel: "Explore parquet collections",
      },
      de: {
        shortLabel: "Fertige Innenräume",
        title: "Warme Räume, durchgängige Flächen.",
        description: "Parkett verbindet die Räume mit natürlicher Holzwärme und sorgfältiger Verlegung vom Untergrund bis zum Finish.",
        ctaLabel: "Parkett-Kollektionen entdecken",
      },
      fr: {
        shortLabel: "Intérieurs achevés",
        title: "Intérieurs chaleureux, sols continus.",
        description: "Le parquet relie les pièces avec la chaleur naturelle du bois et une pose soignée du support à la finition.",
        ctaLabel: "Explorer les collections parquet",
      },
    },
  },
  {
    id: "struttura-esterna",
    number: "06",
    start: 5 / 9,
    end: 6 / 9,
    anchor: 0.57,
    zone: "substructure",
    routePath: "/sopraelevati",
    locales: {
      it: {
        shortLabel: "Struttura esterna",
        title: "La tecnica sotto la terrazza.",
        description: "Orditura e supporti creano una base stabile, drenante e ispezionabile prima della posa del decking.",
        ctaLabel: "Scopri i pavimenti sopraelevati",
      },
      en: {
        shortLabel: "Exterior substructure",
        title: "The engineering beneath the terrace.",
        description: "The supporting frame creates a stable, drained and accessible base before the decking is installed.",
        ctaLabel: "Explore raised floors",
      },
      de: {
        shortLabel: "Unterkonstruktion außen",
        title: "Die Technik unter der Terrasse.",
        description: "Die tragende Unterkonstruktion bildet einen stabilen, drainierten und zugänglichen Untergrund für die Dielen.",
        ctaLabel: "Doppelböden entdecken",
      },
      fr: {
        shortLabel: "Structure extérieure",
        title: "La technique sous la terrasse.",
        description: "La structure porteuse forme une base stable, drainée et accessible avant la pose du decking.",
        ctaLabel: "Découvrir les planchers surélevés",
      },
    },
  },
  {
    id: "posa-decking",
    number: "07",
    start: 6 / 9,
    end: 7 / 9,
    anchor: 0.68,
    zone: "decking",
    routePath: "/externo",
    locales: {
      it: {
        shortLabel: "Posa del decking",
        title: "Il decking completa la terrazza.",
        description: "Doghe allineate, fissaggi a scomparsa e tagli perimetrali precisi trasformano la struttura in una superficie continua.",
        ctaLabel: "Esplora il decking",
      },
      en: {
        shortLabel: "Decking installation",
        title: "Decking completes the terrace.",
        description: "Aligned boards, concealed fixings and precise perimeter cuts turn the substructure into one continuous surface.",
        ctaLabel: "Explore decking",
      },
      de: {
        shortLabel: "Terrassendielen verlegen",
        title: "Die Dielen machen die Terrasse komplett.",
        description: "Ausgerichtete Dielen, verdeckte Befestigungen und präzise Randzuschnitte schaffen eine durchgängige Fläche.",
        ctaLabel: "Terrassendielen entdecken",
      },
      fr: {
        shortLabel: "Pose du decking",
        title: "Le decking achève la terrasse.",
        description: "Lames alignées, fixations invisibles et coupes périphériques précises transforment la structure en une surface continue.",
        ctaLabel: "Explorer le decking",
      },
    },
  },
  {
    id: "cladding-facciata",
    number: "08",
    start: 7 / 9,
    end: 8 / 9,
    anchor: 0.79,
    zone: "cladding",
    routePath: "/cladding",
    locales: {
      it: {
        shortLabel: "Cladding & Ceiling",
        title: "Il cladding & ceiling veste la facciata.",
        description: "Doghe in legno posate verticalmente danno ritmo e continuità alla facciata, con giunti curati e dettagli a misura.",
        ctaLabel: "Esplora Cladding & Ceiling",
      },
      en: {
        shortLabel: "Cladding & Ceiling",
        title: "Cladding & Ceiling dresses the façade.",
        description: "Vertically installed timber boards bring rhythm and continuity to the façade, with careful joints and tailored details.",
        ctaLabel: "Explore Cladding & Ceiling",
      },
      de: {
        shortLabel: "Cladding & Ceiling",
        title: "Cladding & Ceiling gibt der Fassade ihren Charakter.",
        description: "Vertikal verlegte Holzleisten bringen Rhythmus und Kontinuität an die Fassade, mit sauberen Fugen und passgenauen Details.",
        ctaLabel: "Cladding & Ceiling entdecken",
      },
      fr: {
        shortLabel: "Cladding & Ceiling",
        title: "Le cladding & ceiling habille la façade.",
        description: "Des lames de bois posées verticalement rythment la façade, avec des joints soignés et des détails sur mesure.",
        ctaLabel: "Explorer Cladding & Ceiling",
      },
    },
  },
  {
    id: "casa-completa",
    number: "09",
    start: 8 / 9,
    end: 1.01,
    anchor: 1,
    zone: "complete",
    routePath: "/servizi/levigatura-verniciatura-oliatura",
    isFinal: true,
    locales: {
      it: {
        shortLabel: "Casa completa",
        title: "Dal grezzo all’ultima finitura.",
        description: "Parquet, decking, sopraelevati e cladding & ceiling: un unico percorso di fornitura e posa per interni ed esterni coordinati.",
        ctaLabel: "Scopri i servizi parquet",
      },
      en: {
        shortLabel: "Complete home",
        title: "From raw shell to final finish.",
        description: "Parquet, decking, raised floors and cladding & ceiling: one supply and installation journey for coordinated interiors and exteriors.",
        ctaLabel: "Explore parquet services",
      },
      de: {
        shortLabel: "Fertiges Zuhause",
        title: "Vom Rohbau bis zur letzten Oberfläche.",
        description: "Parkett, Terrassendielen, Doppelböden und Cladding & Ceiling: Lieferung und Verlegung aus einer Hand für innen und außen.",
        ctaLabel: "Parkett-Service entdecken",
      },
      fr: {
        shortLabel: "Maison achevée",
        title: "Du gros œuvre à la dernière finition.",
        description: "Parquet, decking, planchers surélevés et cladding & ceiling : un seul parcours de fourniture et pose pour coordonner intérieurs et extérieurs.",
        ctaLabel: "Découvrir les services parquet",
      },
    },
  },
];
