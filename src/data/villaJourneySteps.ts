import type { Language } from "@/i18n/translations";

export const VILLA_SCROLL_FRAME_COUNT = 90;

export const getVillaScrollFrameUrl = (index: number): string => {
  const clamped = Math.max(0, Math.min(VILLA_SCROLL_FRAME_COUNT - 1, index));
  return `/villa-scroll/frame-${String(clamped + 1).padStart(3, "0")}.webp`;
};

export type FloorplanZone = "shell" | "substructure" | "decking" | "interior" | "pool" | "complete";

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
  /** Path relative to /:lang (e.g. "/hypermatt") */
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
  secondaryCta: string;
  ariaSectionLabel: string;
}

export const VILLA_JOURNEY_COPY: Record<Language, VillaJourneyCopy> = {
  it: {
    scrollHint: "Scorri per trasformare la villa",
    phaseLabel: "Fase",
    progressLabel: "Completamento",
    stageLabel: "Lavorazione",
    planCaption: "VILLA GARDA · PIANTA PIANO TERRA",
    secondaryCta: "Richiedi un sopralluogo",
    ariaSectionLabel: "Trasformazione interattiva della villa sul Lago di Garda dal grezzo al finito",
  },
  en: {
    scrollHint: "Scroll to build the villa",
    phaseLabel: "Phase",
    progressLabel: "Complete",
    stageLabel: "Stage",
    planCaption: "GARDA VILLA · GROUND FLOOR PLAN",
    secondaryCta: "Book a site visit",
    ariaSectionLabel: "Interactive Lake Garda villa transformation from raw shell to finish",
  },
  de: {
    scrollHint: "Scrollen, um die Villa fertigzustellen",
    phaseLabel: "Phase",
    progressLabel: "Fortschritt",
    stageLabel: "Abschnitt",
    planCaption: "VILLA GARDA · GRUNDRISS EG",
    secondaryCta: "Besichtigung anfragen",
    ariaSectionLabel: "Interaktive Verwandlung einer Villa am Gardasee vom Rohbau zum Finish",
  },
  fr: {
    scrollHint: "Faites défiler pour transformer la villa",
    phaseLabel: "Phase",
    progressLabel: "Avancement",
    stageLabel: "Étape",
    planCaption: "VILLA GARDE · PLAN REZ-DE-CHAUSSÉE",
    secondaryCta: "Demander une visite",
    ariaSectionLabel: "Transformation interactive d'une villa sur le lac de Garde du brut au fini",
  },
};

export const VILLA_JOURNEY_STEPS: VillaJourneyStep[] = [
  {
    id: "il-grezzo",
    number: "01",
    start: 0,
    end: 0.16,
    anchor: 0.02,
    zone: "shell",
    routePath: "/servizi/fornitura-e-posa",
    locales: {
      it: {
        shortLabel: "Il grezzo",
        title: "Ogni casa inizia dal grezzo.",
        description:
          "Involucro chiuso, massetto a vista, pareti grezze e terrazza in cemento sul Lago di Garda. Scorri e guarda Kalēa® trasformarla.",
        ctaLabel: "Scopri fornitura e posa",
      },
      en: {
        shortLabel: "Raw shell",
        title: "Every home starts raw.",
        description:
          "Closed shell, exposed screed, bare walls and concrete terrace overlooking Lake Garda. Scroll and watch Kalēa® transform it.",
        ctaLabel: "Explore turnkey service",
      },
      de: {
        shortLabel: "Rohbau",
        title: "Jedes Haus beginnt im Rohbau.",
        description:
          "Geschlossene Hülle, sichtbarer Estrich, rohe Wände und Betonterrasse am Gardasee. Scrollen Sie und erleben Sie die Verwandlung mit Kalēa®.",
        ctaLabel: "Lieferung & Verlegung",
      },
      fr: {
        shortLabel: "Gros œuvre",
        title: "Tout commence au brut.",
        description:
          "Enveloppe close, chape apparente, murs bruts et terrasse en béton face au lac de Garde. Faites défiler pour voir Kalēa® la transformer.",
        ctaLabel: "Fourniture et pose",
      },
    },
  },
  {
    id: "struttura-esterno",
    number: "02",
    start: 0.16,
    end: 0.36,
    anchor: 0.24,
    zone: "substructure",
    routePath: "/sopraelevati",
    locales: {
      it: {
        shortLabel: "Struttura & sottofondi",
        title: "L'ingegneria sotto le superfici.",
        description:
          "Piedini regolabili, magatelli in alluminio sulla terrazza, drenaggio ispezionabile e rivestimento ceramico della vasca piscina.",
        ctaLabel: "Sistemi sopraelevati",
      },
      en: {
        shortLabel: "Substructure",
        title: "Engineering beneath every surface.",
        description:
          "Adjustable pedestals, aluminum joists across the terrace, inspectable drainage and ceramic tiling for the pool basin.",
        ctaLabel: "Raised floor systems",
      },
      de: {
        shortLabel: "Unterkonstruktion",
        title: "Technik unter jeder Fläche.",
        description:
          "Verstellbare Stelzlager, Aluminium-Tragprofile auf der Terrasse, revisionsfähige Drainage und keramische Poolauskleidung.",
        ctaLabel: "Stelzlager-Systeme",
      },
      fr: {
        shortLabel: "Sous-structure",
        title: "L'ingénierie sous la surface.",
        description:
          "Plots réglables, lambourdes en aluminium sur la terrasse, drainage visitable et revêtement céramique du bassin.",
        ctaLabel: "Sols surélevés",
      },
    },
  },
  {
    id: "decking-e-facciata",
    number: "03",
    start: 0.36,
    end: 0.56,
    anchor: 0.46,
    zone: "decking",
    routePath: "/externo",
    locales: {
      it: {
        shortLabel: "Decking & facciata",
        title: "Legno vivo su terrazza e facciata.",
        description:
          "Le doghe Externo rivestono terrazza e bordo piscina con fissaggi a scomparsa, mentre la facciata superiore si veste di doghe verticali in legno.",
        ctaLabel: "Esplora Externo",
      },
      en: {
        shortLabel: "Decking & facade",
        title: "Warm timber across deck and facade.",
        description:
          "Externo planks clad the terrace and poolside with concealed clips while vertical timber slats dress the upper architecture.",
        ctaLabel: "Explore Externo",
      },
      de: {
        shortLabel: "Decking & Fassade",
        title: "Holz auf Terrasse und Fassade.",
        description:
          "Externo-Dielen bekleiden Terrasse und Poolrand mit verdeckten Clips, während vertikale Holzlamellen die Obergeschossfassade kleiden.",
        ctaLabel: "Externo entdecken",
      },
      fr: {
        shortLabel: "Decking & façade",
        title: "Bois chaleureux, sol et façade.",
        description:
          "Les lames Externo habillent terrasse et bord de piscine par clips invisibles, tandis que les lames verticales subliment la façade.",
        ctaLabel: "Découvrir Externo",
      },
    },
  },
  {
    id: "interni-e-rivestimenti",
    number: "04",
    start: 0.56,
    end: 0.74,
    anchor: 0.66,
    zone: "interior",
    routePath: "/hypermatt",
    locales: {
      it: {
        shortLabel: "Interni & rivestimenti",
        title: "Interni caldi, superfici continue.",
        description:
          "Pavimenti Hypermatt e parquet con incastro Välinge 5G, ceramiche Kalēa® e luce architettonica trasformano ogni stanza in un rifugio.",
        ctaLabel: "Esplora Hypermatt",
      },
      en: {
        shortLabel: "Interiors",
        title: "Warm interiors, seamless floors.",
        description:
          "Hypermatt and parquet floors with Välinge 5G locking, Kalēa® ceramics and architectural lighting bring every room to life.",
        ctaLabel: "Explore Hypermatt",
      },
      de: {
        shortLabel: "Innenräume",
        title: "Warme Böden, fließende Räume.",
        description:
          "Hypermatt und Parkett mit Välinge 5G System, Kalēa® Keramik und Lichtarchitektur verwandeln jeden Raum in ein Zuhause.",
        ctaLabel: "Hypermatt entdecken",
      },
      fr: {
        shortLabel: "Intérieurs",
        title: "Intérieurs chaleureux, sols continus.",
        description:
          "Sols Hypermatt et parquet à assemblage Välinge 5G, céramiques Kalēa® et lumière architecturale donnent vie à chaque pièce.",
        ctaLabel: "Découvrir Hypermatt",
      },
    },
  },
  {
    id: "piscina-e-luce",
    number: "05",
    start: 0.74,
    end: 0.88,
    anchor: 0.81,
    zone: "pool",
    routePath: "/ceramiche-esterni",
    locales: {
      it: {
        shortLabel: "Piscina & in/out",
        title: "Continuità tra casa, acqua e lago.",
        description:
          "Soglie a filo, rivestimenti antiscivolo a bordo vasca e luce calda al tramonto uniscono zona giorno, terrazza e piscina in un unico respiro.",
        ctaLabel: "Ceramiche esterni",
      },
      en: {
        shortLabel: "Pool & in/out",
        title: "Seamless flow from living to lake.",
        description:
          "Flush thresholds, slip-resistant poolside surfaces and golden dusk lighting unite living spaces, deck and infinity pool.",
        ctaLabel: "Exterior ceramics",
      },
      de: {
        shortLabel: "Pool & Übergang",
        title: "Fließender Übergang zum See.",
        description:
          "Schwellenlose Übergänge, rutschfeste Poolflächen und warmes Abendlicht verbinden Wohnraum, Terrasse und Infinity-Pool.",
        ctaLabel: "Außenkeramik",
      },
      fr: {
        shortLabel: "Piscine & in/out",
        title: "Continuité entre salon, eau et lac.",
        description:
          "Seuils affleurants, surfaces antidérapantes autour du bassin et lumière dorée unissent séjour, terrasse et piscine.",
        ctaLabel: "Céramiques extérieures",
      },
    },
  },
  {
    id: "consegna",
    number: "06",
    start: 0.88,
    end: 1.01,
    anchor: 0.99,
    zone: "complete",
    routePath: "/preventivo-online",
    isFinal: true,
    locales: {
      it: {
        shortLabel: "Consegna",
        title: "Benvenuti a casa.",
        description:
          "La villa sul Lago di Garda è completa: un unico partner per fornitura e posa chiavi in mano firmata Kalēa®.",
        ctaLabel: "Preventivo online",
      },
      en: {
        shortLabel: "Handover",
        title: "Welcome home.",
        description:
          "The Lake Garda villa is complete: one trusted partner for turnkey supply and installation by Kalēa®.",
        ctaLabel: "Online quote",
      },
      de: {
        shortLabel: "Übergabe",
        title: "Willkommen zu Hause.",
        description:
          "Die Villa am Gardasee ist fertiggestellt: ein einziger Partner für schlüsselfertige Lieferung und Verlegung von Kalēa®.",
        ctaLabel: "Online-Angebot",
      },
      fr: {
        shortLabel: "Livraison",
        title: "Bienvenue chez vous.",
        description:
          "La villa sur le lac de Garde est achevée : un interlocuteur unique pour la fourniture et la pose clé en main par Kalēa®.",
        ctaLabel: "Devis en ligne",
      },
    },
  },
];