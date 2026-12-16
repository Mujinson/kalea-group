/** Copy of the Parquet pages. `Record<Lang, typeof it>` makes a missing key in any language a type error. */
const it = {
  hero: {
    eyebrow: "Collezioni in legno",
    title: "Parquet",
    subtitle: "Rovere e legni pregiati. Plance, spine e finiture artigianali, scelti e posati dalle nostre squadre.",
    primary: "Scopri le collezioni",
    secondary: "Richiedi un sopralluogo",
    alt: "Parquet in rovere in una camera da letto luminosa",
  },
  manifesto: {
    eyebrow: "Il nostro modo",
    text: "Un parquet non si sceglie da un catalogo. Si sceglie alla luce della stanza, sotto le mani, pensando a come invecchierà insieme alla casa.",
  },
  stats: { collections: "Collezioni", layers: "Strati di costruzione", thickness: "Spessore", wear: "Strato nobile, fino a" },
  collections: {
    eyebrow: "Le collezioni",
    title: "Quindici caratteri, un solo materiale.",
    text: "Dal segno minimale alle tonalità più materiche: trascina e trova la tua.",
    galleryLabel: "Collezioni di parquet",
    discover: "Scopri",
    index: "Indice delle collezioni",
  },
  story: {
    eyebrow: "La materia",
    title: "Cosa c'è dentro una plancia.",
    steps: [
      { label: "Struttura", title: "Tre strati, nessuna tensione.", text: "Strato nobile in rovere europeo su supporto multistrato di betulla: il legno resta stabile anche quando cambiano temperatura e umidità." },
      { label: "Superficie", title: "Finiture da toccare.", text: "Spazzolatura, oliatura e verniciatura extra-opaca restituiscono la natura tattile del legno, senza effetto plastico." },
      { label: "Disegno", title: "Plancia o spina.", text: "Plance larghe che allungano lo spazio, oppure spina italiana e ungherese per chi vuole un disegno deciso." },
      { label: "Durata", title: "Si rigenera, non si sostituisce.", text: "Uno strato nobile generoso permette più cicli di levigatura nel tempo: il pavimento si rinnova insieme alla casa." },
    ],
    alts: ["Plance di rovere in un soggiorno", "Superficie del parquet con finitura spazzolata", "Parquet posato a spina", "Parquet a grande formato in una residenza"],
  },
  grain: { alt: "Dettaglio ravvicinato delle venature del rovere", caption: "Ogni plancia ha una venatura che non si ripete." },
  specs: {
    eyebrow: "Scheda tecnica",
    title: "Formati e spessori.",
    note: "Misure di ogni collezione. Essenza, tonalità e finitura si definiscono insieme, con i campioni in mano.",
    columns: ["Collezione", "Formati"] as [string, string],
    cta: "Chiedi i campioni",
  },
  laminates: {
    eyebrow: "In alternativa",
    title: "Laminati tecnici",
    text: "Per chi cerca l'aspetto del legno con più resistenza e un budget contenuto.",
    cta: "Vedi i laminati",
  },
  cta: {
    eyebrow: "Dal sopralluogo alla posa",
    title: "Vediamolo a casa tua.",
    text: "Veniamo a misurare, portiamo i campioni e ti consegniamo un preventivo chiaro.",
    primary: "Richiedi un sopralluogo",
    secondary: "Provalo nella tua stanza",
  },
  detail: {
    eyebrow: "Collezione Parquet",
    back: "Tutte le collezioni",
    tryIt: "Provalo a casa tua",
    info: "Richiedi informazioni",
    identity: "L'identità della collezione",
    sheetEyebrow: "Scheda tecnica",
    sheetTitle: "In sintesi.",
    formats: "Formati",
    finishes: "Finiture",
    uses: "Ambienti",
    grainAlt: "Dettaglio delle venature della collezione",
    others: "Altre collezioni",
    othersLabel: "Altre collezioni di parquet",
    ctaTitle: "Toccalo dal vivo.",
    ctaText: "Portiamo i campioni della collezione a casa tua o in cantiere e valutiamo insieme posa e finitura.",
  },
  /** Collection taglines; Italian comes from the collection data. */
  taglines: {} as Record<string, string>,
};
export type ParquetCopy = typeof it;

const en: ParquetCopy = {
  hero: { eyebrow: "Wood collections", title: "Parquet", subtitle: "Oak and fine woods. Planks, herringbone and hand finishes, selected and installed by our own teams.", primary: "See the collections", secondary: "Request a site visit", alt: "Oak parquet in a bright bedroom" },
  manifesto: { eyebrow: "Our way", text: "A wood floor is not chosen from a catalogue. It is chosen in the light of the room, under your hands, thinking about how it will age with the house." },
  stats: { collections: "Collections", layers: "Construction layers", thickness: "Thickness", wear: "Wear layer, up to" },
  collections: { eyebrow: "The collections", title: "Fifteen characters, one material.", text: "From minimal lines to the most textured tones: drag and find yours.", galleryLabel: "Parquet collections", discover: "Discover", index: "Collection index" },
  story: {
    eyebrow: "The material", title: "What is inside a plank.",
    steps: [
      { label: "Structure", title: "Three layers, no tension.", text: "A European oak wear layer on a birch plywood core: the wood stays stable when temperature and humidity change." },
      { label: "Surface", title: "Finishes to touch.", text: "Brushing, oiling and extra-matt lacquer bring back the tactile nature of wood, with no plastic effect." },
      { label: "Pattern", title: "Plank or herringbone.", text: "Wide planks that lengthen the room, or Italian and Hungarian herringbone for a bolder pattern." },
      { label: "Lifespan", title: "Renewed, not replaced.", text: "A generous wear layer allows several sanding cycles over time: the floor is renewed along with the house." },
    ],
    alts: ["Oak planks in a living room", "Parquet surface with a brushed finish", "Herringbone parquet", "Large-format parquet in a residence"],
  },
  grain: { alt: "Close-up of oak grain", caption: "Every plank has a grain that never repeats." },
  specs: { eyebrow: "Data sheet", title: "Formats and thickness.", note: "Sizes of each collection. Species, tone and finish are defined together, with the samples in hand.", columns: ["Collection", "Formats"], cta: "Ask for samples" },
  laminates: { eyebrow: "Alternatively", title: "Technical laminates", text: "For the look of wood with more resistance and a lower budget.", cta: "See the laminates" },
  cta: { eyebrow: "From site visit to installation", title: "Let's see it in your home.", text: "We come to measure, bring the samples and give you a clear quote.", primary: "Request a site visit", secondary: "Try it in your room" },
  detail: { eyebrow: "Parquet collection", back: "All collections", tryIt: "Try it in your home", info: "Request information", identity: "The identity of the collection", sheetEyebrow: "Data sheet", sheetTitle: "At a glance.", formats: "Formats", finishes: "Finishes", uses: "Spaces", grainAlt: "Close-up of the collection's grain", others: "Other collections", othersLabel: "Other parquet collections", ctaTitle: "Touch it in person.", ctaText: "We bring the collection samples to your home or site and assess installation and finish together." },
  taglines: {
    signature: "Wide plank, authentic character", dream: "Versatile elegance in oak", star: "Iconic herringbone", sense: "Deep, tactile material", element: "Essential minimalism",
    kalika: "Refined colours, tailored soul", him: "Classic oak, natural tone", her: "Warm contemporary tones", ground: "Earthy, textured tones", yles: "Contemporary plank, essential finish",
    palladio: "Italian tradition, noble plank", villa: "Large-format residential elegance", "lumbertech-205": "Technical medium-width plank", "lumbertech-270": "Wide plank, visual comfort", "lumbertech-s700": "Maxi plank, contract performance",
  },
};

const de: ParquetCopy = {
  hero: { eyebrow: "Holzkollektionen", title: "Parkett", subtitle: "Eiche und edle Hölzer. Dielen, Fischgrät und handwerkliche Oberflächen, ausgewählt und verlegt von unseren eigenen Teams.", primary: "Kollektionen ansehen", secondary: "Ortstermin anfragen", alt: "Eichenparkett in einem hellen Schlafzimmer" },
  manifesto: { eyebrow: "Unsere Art", text: "Ein Parkett wählt man nicht aus dem Katalog. Man wählt es im Licht des Raumes, unter den Händen, mit dem Gedanken, wie es mit dem Haus altern wird." },
  stats: { collections: "Kollektionen", layers: "Schichten im Aufbau", thickness: "Stärke", wear: "Nutzschicht, bis zu" },
  collections: { eyebrow: "Die Kollektionen", title: "Fünfzehn Charaktere, ein Material.", text: "Von der minimalen Linie bis zu den kräftigsten Tönen: ziehen und die eigene finden.", galleryLabel: "Parkettkollektionen", discover: "Entdecken", index: "Verzeichnis der Kollektionen" },
  story: {
    eyebrow: "Das Material", title: "Was in einer Diele steckt.",
    steps: [
      { label: "Aufbau", title: "Drei Schichten, keine Spannung.", text: "Nutzschicht aus europäischer Eiche auf Birkensperrholz: Das Holz bleibt stabil, auch wenn Temperatur und Feuchtigkeit wechseln." },
      { label: "Oberfläche", title: "Oberflächen zum Anfassen.", text: "Bürsten, Ölen und extramatte Lackierung geben dem Holz seine fühlbare Natur zurück, ohne Kunststoffeffekt." },
      { label: "Muster", title: "Diele oder Fischgrät.", text: "Breite Dielen, die den Raum strecken, oder italienisches und ungarisches Fischgrät für ein markantes Bild." },
      { label: "Lebensdauer", title: "Erneuern statt ersetzen.", text: "Eine großzügige Nutzschicht erlaubt mehrere Schleifgänge: Der Boden erneuert sich mit dem Haus." },
    ],
    alts: ["Eichendielen in einem Wohnzimmer", "Parkettoberfläche mit gebürsteter Struktur", "Parkett im Fischgrätmuster", "Großformatiges Parkett in einem Wohnhaus"],
  },
  grain: { alt: "Nahaufnahme der Eichenmaserung", caption: "Jede Diele hat eine Maserung, die sich nie wiederholt." },
  specs: { eyebrow: "Datenblatt", title: "Formate und Stärken.", note: "Maße jeder Kollektion. Holzart, Farbton und Oberfläche legen wir gemeinsam fest, mit den Mustern in der Hand.", columns: ["Kollektion", "Formate"], cta: "Muster anfragen" },
  laminates: { eyebrow: "Alternativ", title: "Technisches Laminat", text: "Für Holzoptik mit mehr Widerstandskraft und kleinerem Budget.", cta: "Laminate ansehen" },
  cta: { eyebrow: "Vom Ortstermin bis zur Verlegung", title: "Sehen wir es uns bei Ihnen an.", text: "Wir messen aus, bringen die Muster mit und erstellen ein klares Angebot.", primary: "Ortstermin anfragen", secondary: "Im eigenen Raum ausprobieren" },
  detail: { eyebrow: "Parkettkollektion", back: "Alle Kollektionen", tryIt: "Bei Ihnen zu Hause ausprobieren", info: "Informationen anfragen", identity: "Die Identität der Kollektion", sheetEyebrow: "Datenblatt", sheetTitle: "Auf einen Blick.", formats: "Formate", finishes: "Oberflächen", uses: "Räume", grainAlt: "Nahaufnahme der Maserung der Kollektion", others: "Weitere Kollektionen", othersLabel: "Weitere Parkettkollektionen", ctaTitle: "Live anfassen.", ctaText: "Wir bringen die Muster der Kollektion zu Ihnen nach Hause oder auf die Baustelle und besprechen Verlegung und Oberfläche." },
  taglines: {
    signature: "Breite Diele, echter Charakter", dream: "Vielseitige Eleganz in Eiche", star: "Ikonisches Fischgrät", sense: "Tiefes, fühlbares Material", element: "Essenzieller Minimalismus",
    kalika: "Erlesene Farben, maßgeschneiderte Seele", him: "Klassische Eiche, natürlicher Ton", her: "Warme zeitgenössische Töne", ground: "Erdige, strukturierte Töne", yles: "Zeitgenössische Diele, klare Oberfläche",
    palladio: "Italienische Tradition, edle Diele", villa: "Großformatige Eleganz für das Wohnen", "lumbertech-205": "Technische Diele in mittlerer Breite", "lumbertech-270": "Breite Diele, visueller Komfort", "lumbertech-s700": "Maxi-Diele für den Objektbereich",
  },
};

const fr: ParquetCopy = {
  hero: { eyebrow: "Collections en bois", title: "Parquet", subtitle: "Chêne et bois nobles. Lames, points de Hongrie et finitions artisanales, choisis et posés par nos propres équipes.", primary: "Voir les collections", secondary: "Demander une visite", alt: "Parquet en chêne dans une chambre lumineuse" },
  manifesto: { eyebrow: "Notre manière", text: "Un parquet ne se choisit pas dans un catalogue. Il se choisit à la lumière de la pièce, sous la main, en pensant à la façon dont il vieillira avec la maison." },
  stats: { collections: "Collections", layers: "Couches de construction", thickness: "Épaisseur", wear: "Couche d'usure, jusqu'à" },
  collections: { eyebrow: "Les collections", title: "Quinze caractères, un seul matériau.", text: "Du trait minimal aux tons les plus texturés : faites glisser et trouvez la vôtre.", galleryLabel: "Collections de parquet", discover: "Découvrir", index: "Index des collections" },
  story: {
    eyebrow: "La matière", title: "Ce qu'il y a dans une lame.",
    steps: [
      { label: "Structure", title: "Trois couches, aucune tension.", text: "Couche d'usure en chêne européen sur support en contreplaqué de bouleau : le bois reste stable quand la température et l'humidité changent." },
      { label: "Surface", title: "Des finitions à toucher.", text: "Brossage, huilage et vernis extra-mat rendent au bois sa nature tactile, sans effet plastique." },
      { label: "Dessin", title: "Lame ou chevron.", text: "Des lames larges qui allongent l'espace, ou bâton rompu et point de Hongrie pour un dessin affirmé." },
      { label: "Durée", title: "On le rénove, on ne le remplace pas.", text: "Une couche d'usure généreuse permet plusieurs ponçages dans le temps : le sol se renouvelle avec la maison." },
    ],
    alts: ["Lames de chêne dans un séjour", "Surface de parquet à finition brossée", "Parquet posé en chevrons", "Parquet grand format dans une résidence"],
  },
  grain: { alt: "Gros plan sur le veinage du chêne", caption: "Chaque lame a un veinage qui ne se répète jamais." },
  specs: { eyebrow: "Fiche technique", title: "Formats et épaisseurs.", note: "Dimensions de chaque collection. Essence, teinte et finition se définissent ensemble, échantillons en main.", columns: ["Collection", "Formats"], cta: "Demander des échantillons" },
  laminates: { eyebrow: "En alternative", title: "Stratifiés techniques", text: "Pour l'aspect du bois avec plus de résistance et un budget réduit.", cta: "Voir les stratifiés" },
  cta: { eyebrow: "De la visite à la pose", title: "Voyons-le chez vous.", text: "Nous venons mesurer, apportons les échantillons et vous remettons un devis clair.", primary: "Demander une visite", secondary: "L'essayer dans votre pièce" },
  detail: { eyebrow: "Collection Parquet", back: "Toutes les collections", tryIt: "L'essayer chez vous", info: "Demander des informations", identity: "L'identité de la collection", sheetEyebrow: "Fiche technique", sheetTitle: "En bref.", formats: "Formats", finishes: "Finitions", uses: "Espaces", grainAlt: "Gros plan sur le veinage de la collection", others: "Autres collections", othersLabel: "Autres collections de parquet", ctaTitle: "Touchez-le en vrai.", ctaText: "Nous apportons les échantillons de la collection chez vous ou sur le chantier et évaluons ensemble la pose et la finition." },
  taglines: {
    signature: "Lame large, caractère authentique", dream: "Élégance polyvalente en chêne", star: "Chevrons iconiques", sense: "Matière tactile et profonde", element: "Minimalisme essentiel",
    kalika: "Teintes recherchées, âme sur mesure", him: "Chêne classique, ton naturel", her: "Tons chauds contemporains", ground: "Tons terreux et texturés", yles: "Lame contemporaine, finition essentielle",
    palladio: "Tradition italienne, lame noble", villa: "Élégance résidentielle grand format", "lumbertech-205": "Lame technique de largeur moyenne", "lumbertech-270": "Lame large, confort visuel", "lumbertech-s700": "Maxi lame, performances contract",
  },
};

const all: Record<"it" | "en" | "de" | "fr", ParquetCopy> = { it, en, de, fr };
export const parquetCopy = (language: string): ParquetCopy => all[language as keyof typeof all] ?? it;
/** Tagline of a collection in the visitor's language, falling back to the Italian one from the data. */
export const parquetTagline = (language: string, slug: string, italian: string) => parquetCopy(language).taglines[slug] ?? italian;
