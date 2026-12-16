/** Public laminate hub copy; every added label is required in all four languages. */
const it = {
  title: "Laminati tecnici", eyebrow: "Superfici per interni",
  subtitle: "La presenza del legno, il carattere della materia. Maxi doghe, spine e tiles per abitare e progettare.",
  heroAlt: "Interno con pavimento in laminato e arredi contemporanei",
  discover: "Scopri le collezioni", contact: "Parliamo del tuo progetto", back: "Torna al parquet",
  manifestoLabel: "Estetica e tecnologia",
  manifesto: "Non un'alternativa qualunque. Una superficie da scegliere per il suo disegno, la sua proporzione, il modo in cui cambia uno spazio.",
  collectionsLabel: "La selezione", collectionsTitle: "Sette interpretazioni. Una nuova prospettiva.",
  collectionsText: "Dalla doga lunga alla spina di pesce, fino agli effetti pietra e cemento. Ogni collezione ha un'identità e prestazioni proprie.",
  gallery: "Collezioni di laminati tecnici", open: "Esplora la collezione",
  taglines: {
    "k-uno": "Maxi doga, venatura sincroporo", "prestige-l": "Doga larga, effetto legno autentico",
    "prestige-gold": "Resistenza per gli spazi quotidiani", "syncro-parquet": "Il ritmo della spina di pesce",
    "facile": "Doga larga, posa rapida", "vision-technic": "Tiles effetto acciaio e pietra", "vision-oxid": "Cemento, pietra e graniglia"
  },
  storyLabel: "Il disegno dello spazio", storyTitle: "Prima la proporzione. Poi il dettaglio.",
  steps: [
    { title: "La doga distende lo sguardo.", text: "K-Uno e Prestige L superano i due metri di lunghezza. Una proporzione generosa che lascia correre la venatura e dà continuità agli interni.", alt: "Ambiente con laminato K-Uno in maxi doghe" },
    { title: "La spina dà un ritmo.", text: "Syncro Parquet riprende la spina italiana e ungherese nel formato 120 × 600 mm. Il disegno classico incontra un laminato di classe AC6.", alt: "Interno con laminato Syncro Parquet posato a spina" },
    { title: "La materia cambia linguaggio.", text: "Vision Technic e Vision Oxid esplorano acciaio, pietra, cemento e graniglia. Formati tiles per spazi di lavoro, retail e progetti contemporanei.", alt: "Interno con laminato materico Vision Oxid" }
  ],
  sheetLabel: "Le proporzioni", sheetTitle: "Formati, a colpo d'occhio.",
  columns: ["Collezione", "Formato e spessore"], thickness: "Spessore",
  sheetNote: "Misure dal catalogo. Classi di resistenza, protezione Hydro e sistemi di incastro variano per collezione: scegliamoli in base all'uso dello spazio.",
  ctaTitle: "Il pavimento giusto parte dal tuo spazio.", ctaText: "Raccontaci l'ambiente, l'uso e l'effetto che cerchi. Ti aiutiamo a scegliere la collezione e a definire la posa.",
  visualizer: "Provalo nel tuo ambiente"
};
type Copy = typeof it;
type Lang = "it" | "en" | "de" | "fr";
const copies: Record<Lang, Copy> = {
  it,
  en: {
    title: "Technical laminates", eyebrow: "Interior surfaces",
    subtitle: "The presence of wood, the character of materials. Long planks, herringbone and tiles for living and designing.",
    heroAlt: "Interior with laminate flooring and contemporary furniture",
    discover: "Discover the collections", contact: "Let's discuss your project", back: "Back to parquet",
    manifestoLabel: "Aesthetics and technology", manifesto: "Not just another alternative. A surface chosen for its pattern, its proportions, the way it transforms a space.",
    collectionsLabel: "The selection", collectionsTitle: "Seven interpretations. A new perspective.",
    collectionsText: "From long planks to herringbone, through stone and concrete effects. Each collection has its own identity and performance.",
    gallery: "Technical laminate collections", open: "Explore the collection",
    taglines: { "k-uno": "Long planks, synchronised grain", "prestige-l": "Wide planks, authentic wood effect", "prestige-gold": "Durability for everyday spaces", "syncro-parquet": "The rhythm of herringbone", "facile": "Wide planks, quick installation", "vision-technic": "Steel and stone-effect tiles", "vision-oxid": "Concrete, stone and terrazzo" },
    storyLabel: "Designing space", storyTitle: "Proportion first. Then detail.",
    steps: [
      { title: "Planks draw the eye onward.", text: "K-Uno and Prestige L exceed two metres in length. Generous proportions let the grain flow and bring continuity to interiors.", alt: "Interior with long K-Uno laminate planks" },
      { title: "Herringbone sets a rhythm.", text: "Syncro Parquet reinterprets Italian herringbone and Hungarian chevron in a 120 × 600 mm format. A classic pattern meets AC6-class laminate.", alt: "Interior with Syncro Parquet herringbone laminate" },
      { title: "Materials speak a new language.", text: "Vision Technic and Vision Oxid explore steel, stone, concrete and terrazzo. Tile formats for workspaces, retail and contemporary projects.", alt: "Interior with textured Vision Oxid laminate" }
    ],
    sheetLabel: "Proportions", sheetTitle: "Formats at a glance.", columns: ["Collection", "Format and thickness"], thickness: "Thickness",
    sheetNote: "Dimensions from the catalogue. Resistance classes, Hydro protection and locking systems vary by collection: let's select them for the way your space is used.",
    ctaTitle: "The right floor starts with your space.", ctaText: "Tell us about the room, its use and the effect you want. We help you select the collection and plan the installation.", visualizer: "Try it in your room"
  },
  de: {
    title: "Technische Laminate", eyebrow: "Oberflächen für Innenräume",
    subtitle: "Die Ausstrahlung von Holz, der Charakter des Materials. Lange Dielen, Fischgrät und Fliesenformate zum Wohnen und Gestalten.",
    heroAlt: "Innenraum mit Laminatboden und zeitgemäßer Einrichtung",
    discover: "Kollektionen entdecken", contact: "Sprechen wir über Ihr Projekt", back: "Zurück zum Parkett",
    manifestoLabel: "Ästhetik und Technologie", manifesto: "Nicht irgendeine Alternative. Eine Oberfläche, die Sie wegen ihres Musters, ihrer Proportionen und ihrer Wirkung im Raum wählen.",
    collectionsLabel: "Die Auswahl", collectionsTitle: "Sieben Interpretationen. Eine neue Perspektive.",
    collectionsText: "Von langen Dielen über Fischgrät bis zu Stein- und Betonoptiken. Jede Kollektion hat ihren eigenen Charakter und ihre eigenen Eigenschaften.",
    gallery: "Technische Laminatkollektionen", open: "Kollektion entdecken",
    taglines: { "k-uno": "Lange Dielen, Synchronporen", "prestige-l": "Breite Dielen, authentische Holzoptik", "prestige-gold": "Widerstandsfähig im Alltag", "syncro-parquet": "Der Rhythmus des Fischgräts", "facile": "Breite Dielen, schnelle Verlegung", "vision-technic": "Fliesenformate in Stahl- und Steinoptik", "vision-oxid": "Beton, Stein und Terrazzo" },
    storyLabel: "Raumgestaltung", storyTitle: "Erst die Proportion. Dann das Detail.",
    steps: [
      { title: "Dielen führen den Blick weiter.", text: "K-Uno und Prestige L sind über zwei Meter lang. Großzügige Proportionen lassen die Maserung fließen und verbinden den Innenraum.", alt: "Innenraum mit langen K-Uno-Laminatdielen" },
      { title: "Fischgrät gibt den Rhythmus vor.", text: "Syncro Parquet interpretiert italienisches Fischgrät und ungarische Spitze im Format 120 × 600 mm. Klassisches Muster trifft auf Laminat der Klasse AC6.", alt: "Innenraum mit Syncro-Parquet-Laminat im Fischgrätmuster" },
      { title: "Material erhält eine neue Sprache.", text: "Vision Technic und Vision Oxid erkunden Stahl, Stein, Beton und Terrazzo. Fliesenformate für Arbeitsräume, Einzelhandel und zeitgemäße Projekte.", alt: "Innenraum mit strukturiertem Vision-Oxid-Laminat" }
    ],
    sheetLabel: "Proportionen", sheetTitle: "Formate auf einen Blick.", columns: ["Kollektion", "Format und Stärke"], thickness: "Stärke",
    sheetNote: "Maße aus dem Katalog. Widerstandsklassen, Hydro-Schutz und Verbindungssysteme unterscheiden sich je nach Kollektion: Wir wählen sie passend zur Nutzung Ihres Raums.",
    ctaTitle: "Der richtige Boden beginnt mit Ihrem Raum.", ctaText: "Erzählen Sie uns von Ihrem Raum, seiner Nutzung und der gewünschten Wirkung. Wir helfen bei der Auswahl der Kollektion und der Planung der Verlegung.", visualizer: "In Ihrem Raum ausprobieren"
  },
  fr: {
    title: "Stratifiés techniques", eyebrow: "Surfaces pour l'intérieur",
    subtitle: "La présence du bois, le caractère de la matière. Grandes lames, chevrons et formats dalles pour vivre et concevoir.",
    heroAlt: "Intérieur avec sol stratifié et mobilier contemporain",
    discover: "Découvrir les collections", contact: "Parlons de votre projet", back: "Retour au parquet",
    manifestoLabel: "Esthétique et technologie", manifesto: "Pas une alternative quelconque. Une surface choisie pour son dessin, ses proportions, sa façon de transformer un espace.",
    collectionsLabel: "La sélection", collectionsTitle: "Sept interprétations. Une nouvelle perspective.",
    collectionsText: "Des grandes lames aux chevrons, jusqu'aux effets pierre et béton. Chaque collection possède son identité et ses performances.",
    gallery: "Collections de stratifiés techniques", open: "Explorer la collection",
    taglines: { "k-uno": "Grandes lames, veinage synchronisé", "prestige-l": "Lames larges, effet bois authentique", "prestige-gold": "Résistance pour les espaces du quotidien", "syncro-parquet": "Le rythme des chevrons", "facile": "Lames larges, pose rapide", "vision-technic": "Dalles effet acier et pierre", "vision-oxid": "Béton, pierre et terrazzo" },
    storyLabel: "Le dessin de l'espace", storyTitle: "La proportion d'abord. Le détail ensuite.",
    steps: [
      { title: "La lame prolonge le regard.", text: "K-Uno et Prestige L dépassent deux mètres de longueur. Des proportions généreuses qui laissent courir le veinage et donnent une continuité aux intérieurs.", alt: "Intérieur avec grandes lames de stratifié K-Uno" },
      { title: "Les chevrons donnent le rythme.", text: "Syncro Parquet réinterprète les bâtons rompus italiens et le point de Hongrie au format 120 × 600 mm. Le dessin classique rencontre un stratifié de classe AC6.", alt: "Intérieur avec stratifié Syncro Parquet posé en chevrons" },
      { title: "La matière change de langage.", text: "Vision Technic et Vision Oxid explorent l'acier, la pierre, le béton et le terrazzo. Des formats dalles pour les espaces de travail, les commerces et les projets contemporains.", alt: "Intérieur avec stratifié texturé Vision Oxid" }
    ],
    sheetLabel: "Les proportions", sheetTitle: "Les formats en un regard.", columns: ["Collection", "Format et épaisseur"], thickness: "Épaisseur",
    sheetNote: "Dimensions du catalogue. Classes de résistance, protection Hydro et systèmes d'assemblage varient selon la collection : choisissons-les selon l'usage de votre espace.",
    ctaTitle: "Le bon sol commence par votre espace.", ctaText: "Parlez-nous de la pièce, de son usage et de l'effet recherché. Nous vous aidons à choisir la collection et à définir la pose.", visualizer: "Essayez-le dans votre pièce"
  }
};
export const laminatiCopy = (language: string): Copy => copies[language as Lang] ?? copies.it;
