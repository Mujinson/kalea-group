/** Copy of the Raised floors page. `Record<Lang, typeof it>` makes a missing key in any language a type error. */
const it = {
  hero: {
    eyebrow: "Sistemi modulari",
    title: "Sopraelevati",
    subtitle: "Sistemi modulari ispezionabili per interni tecnici ed esterni di pregio.",
    primary: "Scopri i due sistemi",
    secondary: "Richiedi un sopralluogo",
    alt: "Ufficio con pavimento continuo e corridoio vetrato",
  },
  manifesto: {
    eyebrow: "L'idea",
    text: "Sotto la superficie passa tutto quello che non vuoi vedere: impianti, dati, acqua. Sopra resta solo un pavimento, sempre accessibile.",
  },
  stats: { systems: "Sistemi", module: "Modulo", slab: "Gres per esterni" },
  systems: {
    eyebrow: "I due sistemi",
    title: "Modularità, accesso e libertà progettuale.",
    formats: "Formati",
    finishes: "Finiture",
    uses: "Applicazioni",
    access: {
      tagline: "Pavimento sopraelevato modulare",
      description: "Sistema sopraelevato a pannelli modulari su piedistalli regolabili. Garantisce il passaggio di impianti elettrici, dati e HVAC sotto la superficie calpestabile, mantenendo accessibilità totale e flessibilità di layout.",
      formati: ["600 × 600 mm"],
      finiture: ["Solfato di calcio", "HPL", "Vinilico"],
      applicazioni: ["Uffici direzionali", "Data center", "Showroom", "Spazi flessibili"],
      alt: "Sala riunioni con pavimento sopraelevato e grandi vetrate",
    },
    tech: {
      tagline: "Sopraelevato per esterni e terrazze",
      description: "Sistema sopraelevato per esterni con supporti autolivellanti e lastre in gres porcellanato spesse 20 mm. Posa rapida a secco, ispezionabilità totale e drenaggio integrato per terrazze, coperture e bordo piscina.",
      formati: ["600 × 600 mm", "600 × 1200 mm"],
      finiture: ["Gres 20 mm", "Pietra ricostruita", "Effetto legno"],
      applicazioni: ["Terrazze", "Coperture", "Bordi piscina", "Roof garden"],
      alt: "Terrazza con pavimento sopraelevato per esterni su supporti",
    },
  },
  how: {
    eyebrow: "Come funziona",
    title: "Tre gesti, nessuna colla.",
    steps: [
      { title: "Si regola in quota.", text: "Piedistalli regolabili all'interno, supporti autolivellanti all'esterno: il piano arriva dove serve." },
      { title: "Si appoggia a secco.", text: "Pannelli e lastre si posano senza colla: la posa è rapida e pulita." },
      { title: "Si riapre quando serve.", text: "Ogni modulo si solleva: impianti e drenaggio restano sempre ispezionabili." },
    ],
  },
  specs: {
    eyebrow: "Scheda tecnica",
    title: "In sintesi.",
    note: "Formato, finitura e altezza del piano si definiscono sul progetto, dopo il sopralluogo.",
    rows: [
      { label: "Tipologie", values: ["Access, per interni", "Tech, per esterni"] },
      { label: "Modulo", values: ["600 × 600 mm", "600 × 1200 mm (Tech)"] },
      { label: "Posa", values: ["A secco", "Ispezionabile"] },
      { label: "Ambito", values: ["Uffici e data center", "Terrazze, coperture, roof garden"] },
    ],
    cta: "Richiedi informazioni",
  },
  cta: {
    eyebrow: "Dal sopralluogo alla posa",
    title: "Progettiamolo insieme.",
    text: "Veniamo a rilevare quote e impianti, poi ti proponiamo il sistema adatto con un preventivo chiaro.",
    primary: "Richiedi un sopralluogo",
    secondary: "Vedi il decking",
    alt: "Ambiente di lavoro con pavimento continuo",
  },
};
export type SopraelevatiCopy = typeof it;

const en: SopraelevatiCopy = {
  hero: { eyebrow: "Modular systems", title: "Raised floors", subtitle: "Modular, fully accessible systems for technical interiors and fine outdoor spaces.", primary: "See the two systems", secondary: "Request a site visit", alt: "Office with a seamless floor and a glazed corridor" },
  manifesto: { eyebrow: "The idea", text: "Everything you do not want to see runs below the surface: services, data, water. Above, only a floor remains, always accessible." },
  stats: { systems: "Systems", module: "Module", slab: "Outdoor porcelain" },
  systems: {
    eyebrow: "The two systems", title: "Modularity, access and design freedom.", formats: "Formats", finishes: "Finishes", uses: "Applications",
    access: {
      tagline: "Modular raised access floor",
      description: "Raised floor of modular panels on adjustable pedestals. Electrical, data and HVAC services run beneath the walking surface, keeping full access and layout flexibility.",
      formati: ["600 × 600 mm"], finiture: ["Calcium sulphate", "HPL", "Vinyl"], applicazioni: ["Executive offices", "Data centres", "Showrooms", "Flexible spaces"],
      alt: "Meeting room with a raised floor and large windows",
    },
    tech: {
      tagline: "Raised floor for outdoors and terraces",
      description: "Outdoor raised system with self-levelling supports and 20 mm porcelain stoneware slabs. Fast dry installation, full access and built-in drainage for terraces, roofs and pool surrounds.",
      formati: ["600 × 600 mm", "600 × 1200 mm"], finiture: ["20 mm porcelain", "Reconstituted stone", "Wood effect"], applicazioni: ["Terraces", "Roofs", "Pool surrounds", "Roof gardens"],
      alt: "Terrace with an outdoor raised floor on supports",
    },
  },
  how: {
    eyebrow: "How it works", title: "Three moves, no glue.",
    steps: [
      { title: "Set to height.", text: "Adjustable pedestals indoors, self-levelling supports outdoors: the surface sits exactly where it is needed." },
      { title: "Laid dry.", text: "Panels and slabs are laid without adhesive: installation is fast and clean." },
      { title: "Reopened when needed.", text: "Every module lifts out: services and drainage always stay accessible." },
    ],
  },
  specs: {
    eyebrow: "Technical sheet", title: "At a glance.", note: "Format, finish and floor height are defined on the project, after the site visit.",
    rows: [
      { label: "Types", values: ["Access, indoors", "Tech, outdoors"] },
      { label: "Module", values: ["600 × 600 mm", "600 × 1200 mm (Tech)"] },
      { label: "Installation", values: ["Dry laid", "Accessible"] },
      { label: "Use", values: ["Offices and data centres", "Terraces, roofs, roof gardens"] },
    ],
    cta: "Request information",
  },
  cta: { eyebrow: "From site visit to installation", title: "Let's design it together.", text: "We survey levels and services on site, then propose the right system with a clear quote.", primary: "Request a site visit", secondary: "See the decking", alt: "Workspace with a seamless floor" },
};

const de: SopraelevatiCopy = {
  hero: { eyebrow: "Modulare Systeme", title: "Doppelböden", subtitle: "Modulare, jederzeit zugängliche Systeme für technische Innenräume und hochwertige Außenbereiche.", primary: "Die zwei Systeme", secondary: "Vor-Ort-Termin anfragen", alt: "Büro mit fugenlosem Boden und verglastem Flur" },
  manifesto: { eyebrow: "Die Idee", text: "Unter der Oberfläche verläuft alles, was man nicht sehen will: Leitungen, Daten, Wasser. Darüber bleibt nur ein Boden, jederzeit zugänglich." },
  stats: { systems: "Systeme", module: "Raster", slab: "Feinsteinzeug außen" },
  systems: {
    eyebrow: "Die zwei Systeme", title: "Modularität, Zugang und Gestaltungsfreiheit.", formats: "Formate", finishes: "Oberflächen", uses: "Einsatz",
    access: {
      tagline: "Modularer Doppelboden",
      description: "Doppelboden aus modularen Platten auf verstellbaren Stützen. Elektro-, Daten- und Klimaleitungen verlaufen unter der Lauffläche, bei vollem Zugang und flexibler Raumaufteilung.",
      formati: ["600 × 600 mm"], finiture: ["Calciumsulfat", "HPL", "Vinyl"], applicazioni: ["Büros", "Rechenzentren", "Showrooms", "Flexible Räume"],
      alt: "Besprechungsraum mit Doppelboden und großen Fenstern",
    },
    tech: {
      tagline: "Stelzboden für Außenbereiche und Terrassen",
      description: "Außensystem mit selbstnivellierenden Stelzlagern und 20 mm starken Feinsteinzeugplatten. Schnelle Trockenverlegung, voller Zugang und integrierte Entwässerung für Terrassen, Dächer und Poolumrandungen.",
      formati: ["600 × 600 mm", "600 × 1200 mm"], finiture: ["Feinsteinzeug 20 mm", "Kunststein", "Holzoptik"], applicazioni: ["Terrassen", "Dächer", "Poolumrandungen", "Dachgärten"],
      alt: "Terrasse mit Stelzboden auf Lagern",
    },
  },
  how: {
    eyebrow: "So funktioniert es", title: "Drei Handgriffe, kein Kleber.",
    steps: [
      { title: "Auf Höhe eingestellt.", text: "Verstellbare Stützen innen, selbstnivellierende Stelzlager außen: Die Fläche liegt genau dort, wo sie gebraucht wird." },
      { title: "Trocken verlegt.", text: "Platten werden ohne Kleber aufgelegt: Die Verlegung ist schnell und sauber." },
      { title: "Bei Bedarf wieder geöffnet.", text: "Jedes Modul lässt sich anheben: Leitungen und Entwässerung bleiben immer zugänglich." },
    ],
  },
  specs: {
    eyebrow: "Technisches Datenblatt", title: "Auf einen Blick.", note: "Format, Oberfläche und Bodenhöhe legen wir am Projekt fest, nach dem Ortstermin.",
    rows: [
      { label: "Typen", values: ["Access, innen", "Tech, außen"] },
      { label: "Raster", values: ["600 × 600 mm", "600 × 1200 mm (Tech)"] },
      { label: "Verlegung", values: ["Trocken", "Zugänglich"] },
      { label: "Einsatz", values: ["Büros und Rechenzentren", "Terrassen, Dächer, Dachgärten"] },
    ],
    cta: "Informationen anfragen",
  },
  cta: { eyebrow: "Vom Ortstermin bis zur Verlegung", title: "Planen wir es gemeinsam.", text: "Wir nehmen Höhen und Leitungen vor Ort auf und schlagen das passende System mit einem klaren Angebot vor.", primary: "Vor-Ort-Termin anfragen", secondary: "Zum Decking", alt: "Arbeitsbereich mit fugenlosem Boden" },
};

const fr: SopraelevatiCopy = {
  hero: { eyebrow: "Systèmes modulaires", title: "Planchers surélevés", subtitle: "Systèmes modulaires et accessibles pour intérieurs techniques et extérieurs de prestige.", primary: "Voir les deux systèmes", secondary: "Demander une visite", alt: "Bureau avec sol continu et couloir vitré" },
  manifesto: { eyebrow: "L'idée", text: "Sous la surface passe tout ce que l'on ne veut pas voir : réseaux, données, eau. Au-dessus, il ne reste qu'un sol, toujours accessible." },
  stats: { systems: "Systèmes", module: "Module", slab: "Grès pour l'extérieur" },
  systems: {
    eyebrow: "Les deux systèmes", title: "Modularité, accès et liberté de conception.", formats: "Formats", finishes: "Finitions", uses: "Applications",
    access: {
      tagline: "Plancher technique modulaire",
      description: "Plancher surélevé à dalles modulaires sur vérins réglables. Les réseaux électriques, de données et de climatisation passent sous la surface, avec un accès total et une grande souplesse d'aménagement.",
      formati: ["600 × 600 mm"], finiture: ["Sulfate de calcium", "HPL", "Vinyle"], applicazioni: ["Bureaux de direction", "Centres de données", "Showrooms", "Espaces modulables"],
      alt: "Salle de réunion avec plancher surélevé et grandes baies vitrées",
    },
    tech: {
      tagline: "Plancher sur plots pour extérieurs et terrasses",
      description: "Système extérieur sur plots autonivelants avec dalles en grès cérame de 20 mm. Pose à sec rapide, accès total et drainage intégré pour terrasses, toitures et plages de piscine.",
      formati: ["600 × 600 mm", "600 × 1200 mm"], finiture: ["Grès 20 mm", "Pierre reconstituée", "Effet bois"], applicazioni: ["Terrasses", "Toitures", "Plages de piscine", "Toits-jardins"],
      alt: "Terrasse avec dalles sur plots",
    },
  },
  how: {
    eyebrow: "Comment ça marche", title: "Trois gestes, aucune colle.",
    steps: [
      { title: "Réglé à la bonne hauteur.", text: "Vérins réglables à l'intérieur, plots autonivelants à l'extérieur : la surface arrive là où il faut." },
      { title: "Posé à sec.", text: "Dalles et panneaux se posent sans colle : la pose est rapide et propre." },
      { title: "Rouvert au besoin.", text: "Chaque module se soulève : réseaux et drainage restent toujours accessibles." },
    ],
  },
  specs: {
    eyebrow: "Fiche technique", title: "En bref.", note: "Format, finition et hauteur du plancher se définissent sur le projet, après la visite.",
    rows: [
      { label: "Types", values: ["Access, intérieur", "Tech, extérieur"] },
      { label: "Module", values: ["600 × 600 mm", "600 × 1200 mm (Tech)"] },
      { label: "Pose", values: ["À sec", "Accessible"] },
      { label: "Usage", values: ["Bureaux et centres de données", "Terrasses, toitures, toits-jardins"] },
    ],
    cta: "Demander des informations",
  },
  cta: { eyebrow: "De la visite à la pose", title: "Concevons-le ensemble.", text: "Nous relevons niveaux et réseaux sur place, puis proposons le système adapté avec un devis clair.", primary: "Demander une visite", secondary: "Voir le decking", alt: "Espace de travail avec sol continu" },
};

const copy: Record<"it" | "en" | "de" | "fr", SopraelevatiCopy> = { it, en, de, fr };
export const sopraelevatiCopy = (language: string): SopraelevatiCopy => copy[language as keyof typeof copy] ?? copy.it;
