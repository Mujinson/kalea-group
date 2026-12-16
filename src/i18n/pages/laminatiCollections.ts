/** Laminate collection pages: labels in four languages and the catalogue texts translated from the Italian data. */
import type { LaminatoCollection } from "@/data/laminatiCollections";

type Lang = "it" | "en" | "de" | "fr";
type Slug = "k-uno" | "prestige-l" | "prestige-gold" | "syncro-parquet" | "facile" | "vision-technic" | "vision-oxid";

const it = {
  eyebrow: "Collezione laminati", back: "Tutte le collezioni", tryIt: "Provalo a casa tua", info: "Richiedi informazioni",
  seoGroup: "Laminati Tecnici", heroAlt: "Ambiente con pavimento in laminato",
  identity: "L'identità della collezione", colorsTitle: "Colori", colorsText: "Palette ufficiale della collezione. Campionario fisico su richiesta.",
  thickness: "Spessore", effect: "Effetto", format: "Formato",
  effects: { Legno: "Legno", Pietra: "Pietra", Cemento: "Cemento" },
  traitsLabel: "Tre caratteri", traitsTitle: "Cosa la distingue.",
  surfaceAlt: "Dettaglio della superficie della collezione",
  sheetEyebrow: "Scheda tecnica", sheetTitle: "In sintesi.", formats: "Formato e spessore", uses: "Ambienti",
  others: "Altre collezioni", othersLabel: "Altre collezioni di laminati tecnici",
  ctaTitle: "Toccala dal vivo.", ctaText: "Portiamo i campioni della collezione a casa tua o in cantiere e valutiamo insieme formato, decoro e posa.",
};
type Copy = typeof it;

const copies: Record<Lang, Copy> = {
  it,
  en: {
    eyebrow: "Laminate collection", back: "All collections", tryIt: "Try it in your home", info: "Request information",
    seoGroup: "Technical laminates", heroAlt: "Interior with laminate flooring",
    identity: "The identity of the collection", colorsTitle: "Colours", colorsText: "Official palette of the collection. Physical samples on request.",
    thickness: "Thickness", effect: "Effect", format: "Format",
    effects: { Legno: "Wood", Pietra: "Stone", Cemento: "Concrete" },
    traitsLabel: "Three traits", traitsTitle: "What sets it apart.",
    surfaceAlt: "Close-up of the collection's surface",
    sheetEyebrow: "Data sheet", sheetTitle: "At a glance.", formats: "Format and thickness", uses: "Spaces",
    others: "Other collections", othersLabel: "Other technical laminate collections",
    ctaTitle: "Touch it in person.", ctaText: "We bring the collection samples to your home or site and assess format, décor and installation together.",
  },
  de: {
    eyebrow: "Laminatkollektion", back: "Alle Kollektionen", tryIt: "Bei Ihnen zu Hause ausprobieren", info: "Informationen anfragen",
    seoGroup: "Technische Laminate", heroAlt: "Innenraum mit Laminatboden",
    identity: "Die Identität der Kollektion", colorsTitle: "Farben", colorsText: "Offizielle Farbpalette der Kollektion. Muster auf Anfrage.",
    thickness: "Stärke", effect: "Optik", format: "Format",
    effects: { Legno: "Holz", Pietra: "Stein", Cemento: "Beton" },
    traitsLabel: "Drei Merkmale", traitsTitle: "Was sie auszeichnet.",
    surfaceAlt: "Nahaufnahme der Oberfläche der Kollektion",
    sheetEyebrow: "Datenblatt", sheetTitle: "Auf einen Blick.", formats: "Format und Stärke", uses: "Räume",
    others: "Weitere Kollektionen", othersLabel: "Weitere technische Laminatkollektionen",
    ctaTitle: "Live anfassen.", ctaText: "Wir bringen die Muster der Kollektion zu Ihnen nach Hause oder auf die Baustelle und besprechen Format, Dekor und Verlegung.",
  },
  fr: {
    eyebrow: "Collection de stratifiés", back: "Toutes les collections", tryIt: "Essayez-le chez vous", info: "Demander des informations",
    seoGroup: "Stratifiés techniques", heroAlt: "Intérieur avec sol stratifié",
    identity: "L'identité de la collection", colorsTitle: "Couleurs", colorsText: "Palette officielle de la collection. Échantillons sur demande.",
    thickness: "Épaisseur", effect: "Effet", format: "Format",
    effects: { Legno: "Bois", Pietra: "Pierre", Cemento: "Béton" },
    traitsLabel: "Trois caractères", traitsTitle: "Ce qui la distingue.",
    surfaceAlt: "Détail de la surface de la collection",
    sheetEyebrow: "Fiche technique", sheetTitle: "En bref.", formats: "Format et épaisseur", uses: "Espaces",
    others: "Autres collections", othersLabel: "Autres collections de stratifiés techniques",
    ctaTitle: "Touchez-la en vrai.", ctaText: "Nous apportons les échantillons de la collection chez vous ou sur le chantier et évaluons ensemble format, décor et pose.",
  },
};
export const laminatoDetailCopy = (language: string): Copy => copies[language as Lang] ?? copies.it;

interface Text { description: string; storyTitle: string; story: string; traits: { label: string; description: string }[]; uses: string[] }

const texts: Record<Exclude<Lang, "it">, Record<Slug, Text>> = {
  en: {
    "k-uno": {
      description: "Top-of-the-range laminate in a long-plank format. Hydro technology for resistance to standing water, high-strength 5G Dry locking and a synchronised-pore surface that reproduces the grain of wood with realism.",
      storyTitle: "Long-plank oak, the elegance of length",
      story: "K-Uno is made for those who look to laminate for the same visual nobility as real wood. The 245×2050 mm long plank creates calm rooms, where the grain runs for over two metres without interruption.\n\nThe synchronised-pore surface follows the pattern of the décor, creating a dialogue between sight and touch that is the signature of high-end laminates. Calibrated tones, from contemporary light oak to warmer burnished shades.",
      traits: [
        { label: "Synchronised pore", description: "The surface follows the grain of the décor in register: what the hand feels matches exactly what the eye sees, giving the sensation of real wood." },
        { label: "Hydro", description: "Protective treatment of the edge and of the HDF core that ensures resistance to standing water in normal household use." },
        { label: "5G Dry locking", description: "Fast click installation on all four sides, with high mechanical strength and a joint that stays stable over time." },
      ],
      uses: ["High-end residential", "Hotels", "Executive offices", "Showrooms"],
    },
    "prestige-l": {
      description: "Among the most requested laminates for the realism of its wood effect and the elegance of its large-format plank. Antistatic surface, bevelled edge on all four sides, high-strength TLS Plus locking.",
      storyTitle: "The contemporary classic of laminate",
      story: "Prestige L is the collection that set the standard for premium laminate: wide plank, realistic décor, clean installation. It is designed for those who want the look of parquet but a floor that is simpler to lay and maintain.\n\nThe wide range of oaks, from light Nordic to deep smoked, suits both residential interiors and quality hospitality spaces.",
      traits: [
        { label: "Large-format plank", description: "234 mm wide and over two metres long: a proportion that amplifies the perception of space." },
        { label: "Four-sided bevel", description: "The micro-bevel on all four sides defines each plank, enhancing the rhythm of the layout and hiding small installation tolerances." },
        { label: "TLS Plus locking", description: "An advanced locking system that ensures a precise, tight joint, minimising gaps and misalignment." },
      ],
      uses: ["Residential", "Hospitality", "Retail"],
    },
    "prestige-gold": {
      description: "A laminate with advanced technical features and a wide range of wood-effect décors, from rustic to contemporary. Superior resistance to foot traffic and wear, ideal for public and busy spaces.",
      storyTitle: "The laminate that works every day",
      story: "Prestige Gold is designed for spaces that ask for more: open offices, hotels, restaurants, sales areas. The high-resistance surface absorbs daily traffic without losing its uniformity.\n\nThe look stays warm and residential: a choice that gives public spaces character without giving up the technical solidity of professional laminate.",
      traits: [
        { label: "High resistance", description: "Class AC5: it withstands the intense foot traffic of busy public and commercial spaces while keeping its original look over time." },
        { label: "Antistatic", description: "A permanent treatment that reduces the build-up of electrostatic charge, improving comfort and making the surface easier to clean." },
        { label: "Wide range of décors", description: "Décors ranging from traditional rustic to contemporary oak, to suit any contract project." },
      ],
      uses: ["Contract", "Offices", "Public spaces", "Hotels"],
    },
    "syncro-parquet": {
      description: "A floor that combines the elegance of a herringbone layout, classic Italian or Hungarian chevron, with the strength of latest-generation laminate. Maximum abrasion resistance (class AC6), fire reaction Bfl-s1.",
      storyTitle: "Herringbone returns, in a contemporary key",
      story: "Syncro Parquet takes the most iconic geometric pattern of parquet, herringbone, and brings it to latest-generation laminate. The result is a floor with the historic grace of Italian herringbone or Hungarian chevron and the technical practicality of an AC6 laminate.\n\nA solution for signature homes, boutiques and hospitality, where the identity of the project also runs through the pattern of the floor.",
      traits: [
        { label: "Italian herringbone and Hungarian chevron", description: "The 120×600 mm format makes both historic parquet patterns possible, with the practicality of laminate." },
        { label: "Class AC6", description: "The highest abrasion-resistance rating available for laminates: superior performance even under intense use." },
        { label: "Fire reaction Bfl-s1", description: "A classification that allows its use in public places where certified safety performance is required." },
      ],
      uses: ["Design residential", "Boutiques", "Hospitality", "Contract"],
    },
    facile: {
      description: "The ideal laminate for renovations and new builds where time is short: it transforms a home, a hotel or a shop very quickly, while keeping an elegant look and reliable performance.",
      storyTitle: "When the renovation cannot wait",
      story: "Facile+ is the laminate designed around real site schedules: renovations to hand over in a few days, hotels to bring back into service, shops changing their fit-out.\n\nThe 254 mm wide plank makes installation simpler and faster without penalising the look: the floor stays warm, elegant, recognisably wood.",
      traits: [
        { label: "Ultra-fast installation", description: "A locking system optimised to cut installation times drastically, ideal on renovation sites." },
        { label: "254 mm plank", description: "A generous width that speeds up coverage of the surface and gives the room an airy feel." },
        { label: "Versatile décors", description: "A wide range of wood décors, from light to burnished, to fit any existing interior language." },
      ],
      uses: ["Residential", "Renovations", "Hotels", "Retail"],
    },
    "vision-technic": {
      description: "A collection designed for exhibition fit-out, contract and office: laminates with steel or stone-effect décors in a tile format. Quick to lay and highly resistant to abrasion and foot traffic.",
      storyTitle: "Industrial material, fast installation",
      story: "Vision Technic brings the look of industrial and technical floors to laminate: burnished steel and rough stone surfaces that give character to workspaces and retail environments.\n\nThe tile format follows the contemporary architectural language, where the floor becomes a backdrop that is both neutral and textured.",
      traits: [
        { label: "Tile format", description: "The 327×655 mm format brings the modularity of a tile, perfect for workplaces and commercial spaces." },
        { label: "Technical décors", description: "Burnished steel, rough stone and contemporary textured effects for an essential architectural language." },
        { label: "Resistance to foot traffic", description: "Designed for the intense traffic of offices, trade-fair stands and retail spaces, with consistent performance." },
      ],
      uses: ["Exhibition fit-out", "Contract", "Offices", "Shops"],
    },
    "vision-oxid": {
      description: "Textured stone, concrete and terrazzo effects in a tile format for a modern, industrial design. Highest abrasion-resistance class AC6, Hydro protection against standing water and engineered locking.",
      storyTitle: "Concrete and terrazzo in a laminate format",
      story: "Vision Oxid answers the desire for textured floors, concrete, stone, Venetian terrazzo, on a base that is laid in days rather than weeks. The surface gives back the tactile quality of the original material.\n\nA collection that makes sense in showrooms, concept stores and contemporary offices: spaces where the material identity of the floor tells the brand's story before words do.",
      traits: [
        { label: "Maxi tile 644×644", description: "The large square format widens the visual perception and reduces the number of visible joints." },
        { label: "Class AC6", description: "The highest abrasion resistance available for laminates: ideal for public and industrial spaces with very heavy traffic." },
        { label: "Hydro protection", description: "Protection against short-term standing water, essential for the most demanding contract environments." },
      ],
      uses: ["Contract", "Retail", "Offices", "Industrial spaces"],
    },
  },
  de: {
    "k-uno": {
      description: "Spitzenlaminat im Langdielenformat. Hydro-Technologie für Beständigkeit gegen stehendes Wasser, besonders fester 5G-Dry-Verbund und eine Synchronporen-Oberfläche, die die Holzmaserung realistisch wiedergibt.",
      storyTitle: "Eiche in Langdiele, die Eleganz der Länge",
      story: "K-Uno ist für alle gedacht, die im Laminat dieselbe optische Noblesse wie bei echtem Holz suchen. Die Langdiele 245×2050 mm schafft ruhige Räume, in denen die Maserung über zwei Meter ohne Unterbrechung verläuft.\n\nDie Synchronporen-Oberfläche folgt dem Verlauf des Dekors und schafft einen Dialog zwischen Sehen und Fühlen, der hochwertige Laminate auszeichnet. Abgestimmte Töne, von zeitgemäßer heller Eiche bis zu wärmeren, dunklen Nuancen.",
      traits: [
        { label: "Synchronpore", description: "Die Oberfläche folgt der Maserung des Dekors passgenau: Die Hand spürt genau das, was das Auge sieht, wie bei echtem Holz." },
        { label: "Hydro", description: "Schutzbehandlung von Kante und HDF-Träger, die bei normaler Nutzung im Haushalt Beständigkeit gegen stehendes Wasser bietet." },
        { label: "5G-Dry-Verbund", description: "Schnelles Klicksystem an allen vier Seiten, mit hoher mechanischer Festigkeit und dauerhaft stabiler Fuge." },
      ],
      uses: ["Gehobenes Wohnen", "Hotels", "Chefbüros", "Showrooms"],
    },
    "prestige-l": {
      description: "Eines der gefragtesten Laminate wegen der realistischen Holzoptik und der Eleganz der großformatigen Diele. Antistatische Oberfläche, vierseitige Fase, besonders fester TLS-Plus-Verbund.",
      storyTitle: "Der zeitgemäße Klassiker unter den Laminaten",
      story: "Prestige L ist die Kollektion, die den Maßstab für Premium-Laminat gesetzt hat: breite Diele, realistisches Dekor, saubere Verlegung. Gedacht für alle, die die Ästhetik von Parkett wünschen, aber einen Boden suchen, der sich einfacher verlegen und pflegen lässt.\n\nDie große Auswahl an Eichentönen, von nordisch hell bis tief geräuchert, passt zu Wohnräumen ebenso wie zu hochwertigen Hotel- und Gastronomiebereichen.",
      traits: [
        { label: "Großformatige Diele", description: "234 mm breit und über zwei Meter lang: eine Proportion, die den Raum größer wirken lässt." },
        { label: "Vierseitige Fase", description: "Die Mikrofase an allen vier Seiten zeichnet jede einzelne Diele nach, betont den Rhythmus der Verlegung und verdeckt kleine Verlegetoleranzen." },
        { label: "TLS-Plus-Verbund", description: "Ein weiterentwickeltes Verriegelungssystem für präzise, feste Fugen, das Öffnungen und Versatz auf ein Minimum reduziert." },
      ],
      uses: ["Wohnen", "Hotellerie", "Einzelhandel"],
    },
    "prestige-gold": {
      description: "Ein Laminat mit weiterentwickelten technischen Eigenschaften und einer großen Auswahl an Holzdekoren, von rustikal bis zeitgemäß. Höhere Beständigkeit gegen Begehung und Abnutzung, ideal für öffentliche und stark frequentierte Räume.",
      storyTitle: "Das Laminat, das jeden Tag arbeitet",
      story: "Prestige Gold ist für Räume entwickelt, die mehr verlangen: offene Büros, Hotels, Restaurants, Verkaufsflächen. Die hochbeständige Oberfläche nimmt den täglichen Verkehr auf, ohne ihre Gleichmäßigkeit zu verlieren.\n\nDie Optik bleibt warm und wohnlich: eine Wahl, die öffentlichen Räumen Charakter gibt, ohne auf die technische Solidität eines professionellen Laminats zu verzichten.",
      traits: [
        { label: "Hohe Beständigkeit", description: "Klasse AC5: Es hält der intensiven Begehung stark frequentierter öffentlicher und gewerblicher Räume stand und behält dabei sein ursprüngliches Aussehen." },
        { label: "Antistatisch", description: "Eine dauerhafte Behandlung, die elektrostatische Aufladung verringert und so Komfort und Reinigung der Oberfläche verbessert." },
        { label: "Große Dekorauswahl", description: "Dekore von traditionell rustikal bis zu zeitgemäßer Eiche, passend für jedes Objektprojekt." },
      ],
      uses: ["Objektbereich", "Büros", "Öffentliche Räume", "Hotels"],
    },
    "syncro-parquet": {
      description: "Ein Boden, der die Eleganz der Fischgrätverlegung, klassisch italienisch oder als ungarische Spitze, mit der Robustheit eines Laminats der neuesten Generation verbindet. Höchste Abriebfestigkeit (Klasse AC6), Brandverhalten Bfl-s1.",
      storyTitle: "Das Fischgrät kehrt zurück, zeitgemäß interpretiert",
      story: "Syncro Parquet greift das bekannteste geometrische Muster des Parketts auf, das Fischgrät, und überträgt es auf Laminat der neuesten Generation. Das Ergebnis ist ein Boden mit der historischen Anmut des italienischen Fischgräts oder der ungarischen Spitze und der technischen Alltagstauglichkeit eines AC6-Laminats.\n\nEine Lösung für anspruchsvolle Wohnhäuser, Boutiquen und Hotellerie, in denen die Identität des Projekts auch über das Muster des Bodens entsteht.",
      traits: [
        { label: "Italienisches Fischgrät und ungarische Spitze", description: "Das Format 120×600 mm ermöglicht beide historischen Muster der Parketttradition, mit den praktischen Vorzügen von Laminat." },
        { label: "Klasse AC6", description: "Die höchste Abriebklasse, die es für Laminate gibt: überlegene Leistung auch bei intensiver Nutzung." },
        { label: "Brandverhalten Bfl-s1", description: "Eine Klassifizierung, die den Einsatz in öffentlichen Räumen erlaubt, in denen geprüfte Sicherheitseigenschaften verlangt werden." },
      ],
      uses: ["Designorientiertes Wohnen", "Boutiquen", "Hotellerie", "Objektbereich"],
    },
    facile: {
      description: "Das ideale Laminat für Renovierungen und Neubauten, bei denen es schnell gehen muss: Es verwandelt ein Haus, ein Hotel oder ein Geschäft in kürzester Zeit, bei eleganter Optik und verlässlichen Eigenschaften.",
      storyTitle: "Wenn die Renovierung nicht warten kann",
      story: "Facile+ ist das Laminat für die Zeitpläne echter Baustellen: Renovierungen, die in wenigen Tagen übergeben werden müssen, Hotels, die wieder in Betrieb gehen, Geschäfte, die ihre Einrichtung wechseln.\n\nDie 254 mm breite Diele vereinfacht und beschleunigt die Verlegung, ohne die Optik zu beeinträchtigen: Der Boden bleibt warm, elegant und erkennbar Holz.",
      traits: [
        { label: "Besonders schnelle Verlegung", description: "Ein Verbundsystem, das die Verlegezeit deutlich verkürzt, ideal auf Renovierungsbaustellen." },
        { label: "Diele 254 mm", description: "Eine großzügige Breite, mit der die Fläche schneller belegt ist und der Raum luftiger wirkt." },
        { label: "Vielseitige Dekore", description: "Eine große Auswahl an Holzdekoren, von hell bis dunkel, die sich in jede bestehende Einrichtung einfügt." },
      ],
      uses: ["Wohnen", "Renovierungen", "Hotels", "Einzelhandel"],
    },
    "vision-technic": {
      description: "Eine Kollektion für Messebau, Objektbereich und Büro: Laminate mit Dekoren in Stahl- oder Steinoptik im Fliesenformat. Schnell zu verlegen, sehr beständig gegen Abrieb und Begehung.",
      storyTitle: "Industrielles Material, schnelle Verlegung",
      story: "Vision Technic bringt die Ästhetik industrieller und technischer Böden ins Laminat: Oberflächen in brüniertem Stahl und rohem Stein, die Arbeitsräumen und Verkaufsflächen Charakter geben.\n\nDas Fliesenformat folgt der zeitgenössischen Architektursprache, in der der Boden zugleich neutraler und materialbetonter Hintergrund ist.",
      traits: [
        { label: "Fliesenformat", description: "Das Format 327×655 mm bietet die Modularität einer Fliese, ideal für Arbeitsräume und gewerbliche Flächen." },
        { label: "Technische Dekore", description: "Brünierter Stahl, roher Stein und zeitgemäße Strukturoptiken für eine reduzierte Architektursprache." },
        { label: "Beständig gegen Begehung", description: "Für die intensive Nutzung in Büros, auf Messeständen und Verkaufsflächen entwickelt, mit gleichbleibender Leistung." },
      ],
      uses: ["Messebau", "Objektbereich", "Büros", "Geschäfte"],
    },
    "vision-oxid": {
      description: "Strukturoptiken in Stein, Beton und Terrazzo im Fliesenformat für ein modernes, industrielles Design. Höchste Abriebklasse AC6, Hydro-Schutz gegen stehendes Wasser und technischer Verbund.",
      storyTitle: "Beton und Terrazzo im Laminatformat",
      story: "Vision Oxid ist die Antwort auf den Wunsch nach materialbetonten Böden, Beton, Stein, venezianischem Terrazzo, auf einem Träger, der in Tagen statt in Wochen verlegt ist. Die Oberfläche gibt die Haptik des Originalmaterials wieder.\n\nEine Kollektion für Showrooms, Concept Stores und zeitgemäße Büros: Räume, in denen die Materialität des Bodens die Marke erzählt, noch bevor Worte es tun.",
      traits: [
        { label: "Maxi-Fliese 644×644", description: "Das große quadratische Format weitet die Raumwirkung und verringert die Zahl der sichtbaren Fugen." },
        { label: "Klasse AC6", description: "Die höchste Abriebfestigkeit, die es für Laminate gibt: ideal für öffentliche und industrielle Räume mit sehr hoher Frequenz." },
        { label: "Hydro-Schutz", description: "Schutz gegen kurzzeitig stehendes Wasser, wesentlich für die anspruchsvollsten Objektbereiche." },
      ],
      uses: ["Objektbereich", "Einzelhandel", "Büros", "Industrielle Räume"],
    },
  },
  fr: {
    "k-uno": {
      description: "Stratifié haut de gamme au format grande lame. Technologie Hydro pour résister à l'eau stagnante, assemblage 5G Dry à très haute tenue et surface à pores synchronisés qui reproduit avec réalisme le veinage du bois.",
      storyTitle: "Chêne en grande lame, l'élégance de la longueur",
      story: "K-Uno s'adresse à ceux qui cherchent dans le stratifié la même noblesse visuelle que le bois véritable. La grande lame 245×2050 mm crée des espaces apaisés, où le veinage court sur plus de deux mètres sans interruption.\n\nLa surface à pores synchronisés suit le dessin du décor et crée un dialogue entre la vue et le toucher, signature des stratifiés haut de gamme. Des tonalités calibrées, du chêne clair contemporain aux nuances brunies plus chaudes.",
      traits: [
        { label: "Pores synchronisés", description: "La surface suit exactement le veinage du décor : la main ressent précisément ce que l'œil voit, comme sur du bois véritable." },
        { label: "Hydro", description: "Traitement protecteur du chant et du support HDF qui assure la résistance à l'eau stagnante dans un usage domestique normal." },
        { label: "Assemblage 5G Dry", description: "Pose rapide par clic sur les quatre côtés, avec une tenue mécanique élevée et un joint stable dans le temps." },
      ],
      uses: ["Résidentiel haut de gamme", "Hôtels", "Bureaux de direction", "Showrooms"],
    },
    "prestige-l": {
      description: "Parmi les stratifiés les plus demandés pour le réalisme de l'effet bois et l'élégance de la lame grand format. Surface antistatique, chanfrein sur les quatre côtés, assemblage TLS Plus à haute tenue.",
      storyTitle: "Le classique contemporain du stratifié",
      story: "Prestige L est la collection qui a défini le standard du stratifié premium : lame large, décor réaliste, pose nette. Elle est pensée pour ceux qui veulent l'esthétique du parquet mais un sol plus simple à poser et à entretenir.\n\nSa large gamme de chênes, du clair nordique au fumé profond, convient aussi bien aux intérieurs résidentiels qu'aux espaces d'hôtellerie de qualité.",
      traits: [
        { label: "Lame grand format", description: "234 mm de largeur pour plus de deux mètres de longueur : une proportion qui amplifie la perception de l'espace." },
        { label: "Chanfrein 4 côtés", description: "Le micro-chanfrein sur les quatre côtés dessine chaque lame, souligne le rythme de la pose et masque les petites tolérances d'installation." },
        { label: "Assemblage TLS Plus", description: "Un système de verrouillage évolué qui assure la précision et la tenue du joint, en réduisant au minimum les ouvertures et les désalignements." },
      ],
      uses: ["Résidentiel", "Hôtellerie", "Commerces"],
    },
    "prestige-gold": {
      description: "Un stratifié aux caractéristiques techniques évoluées, avec une large gamme de décors effet bois, du rustique au contemporain. Résistance supérieure au passage et à l'usure, idéal pour les lieux publics et très fréquentés.",
      storyTitle: "Le stratifié qui travaille tous les jours",
      story: "Prestige Gold est conçu pour les espaces qui exigent davantage : bureaux ouverts, hôtels, restaurants, espaces de vente. La surface à haute résistance absorbe le passage quotidien sans perdre son uniformité.\n\nL'esthétique reste chaleureuse et résidentielle : un choix qui donne du caractère aux espaces publics sans renoncer à la solidité technique d'un stratifié professionnel.",
      traits: [
        { label: "Haute résistance", description: "Classe AC5 : il résiste au passage intense des lieux publics et commerciaux très fréquentés en conservant son aspect d'origine dans le temps." },
        { label: "Antistatique", description: "Un traitement permanent qui réduit l'accumulation de charges électrostatiques et améliore le confort et l'entretien de la surface." },
        { label: "Large gamme de décors", description: "Des décors allant du rustique traditionnel au chêne contemporain, pour s'adapter à tout projet contract." },
      ],
      uses: ["Contract", "Bureaux", "Espaces publics", "Hôtels"],
    },
    "syncro-parquet": {
      description: "Un sol qui associe l'élégance de la pose en chevrons, bâtons rompus à l'italienne ou point de Hongrie, à la robustesse d'un stratifié de dernière génération. Résistance maximale à l'abrasion (classe AC6), réaction au feu Bfl-s1.",
      storyTitle: "Le chevron revient, dans une lecture contemporaine",
      story: "Syncro Parquet reprend le dessin géométrique le plus emblématique du parquet, le chevron, et le transpose dans un stratifié de dernière génération. Le résultat est un sol qui a la grâce historique des bâtons rompus ou du point de Hongrie et la praticité technique d'un stratifié AC6.\n\nUne solution pour les résidences d'auteur, les boutiques et l'hôtellerie, où l'identité du projet passe aussi par le dessin du sol.",
      traits: [
        { label: "Bâtons rompus et point de Hongrie", description: "Le format 120×600 mm permet de réaliser les deux dessins historiques de la tradition du parquet, avec la praticité du stratifié." },
        { label: "Classe AC6", description: "La plus haute classe de résistance à l'abrasion disponible pour les stratifiés : des performances supérieures même en usage intensif." },
        { label: "Réaction au feu Bfl-s1", description: "Un classement qui permet son utilisation dans les lieux publics où des performances de sécurité certifiées sont exigées." },
      ],
      uses: ["Résidentiel design", "Boutiques", "Hôtellerie", "Contract"],
    },
    facile: {
      description: "Le stratifié idéal pour les rénovations et les constructions neuves où les délais sont courts : il transforme une maison, un hôtel ou un magasin en très peu de temps, avec une esthétique élégante et des performances fiables.",
      storyTitle: "Quand la rénovation ne peut pas attendre",
      story: "Facile+ est le stratifié pensé pour les délais réels du chantier : des rénovations à livrer en quelques jours, des hôtels à remettre en service, des magasins qui changent d'aménagement.\n\nLa lame large de 254 mm simplifie et accélère la pose sans pénaliser l'esthétique : le sol reste chaleureux, élégant, reconnaissable comme du bois.",
      traits: [
        { label: "Pose ultra-rapide", description: "Un système d'assemblage optimisé pour réduire fortement les temps d'installation, idéal sur les chantiers de rénovation." },
        { label: "Lame 254 mm", description: "Une largeur généreuse qui accélère la couverture de la surface et donne de l'ampleur à la pièce." },
        { label: "Décors polyvalents", description: "Une large gamme de décors bois, du clair au bruni, pour s'intégrer à tout langage d'intérieur existant." },
      ],
      uses: ["Résidentiel", "Rénovations", "Hôtels", "Commerces"],
    },
    "vision-technic": {
      description: "Une collection pensée pour l'aménagement d'expositions, le contract et le bureau : des stratifiés aux décors effet acier ou pierre au format dalle. Rapide à poser, très résistante à l'abrasion et au passage.",
      storyTitle: "Matière industrielle, pose rapide",
      story: "Vision Technic apporte au stratifié l'esthétique des sols industriels et techniques : des surfaces en acier bruni et en pierre brute qui donnent du caractère aux espaces de travail et aux commerces.\n\nLe format dalle accompagne le langage architectural contemporain, où le sol devient un fond à la fois neutre et matiériste.",
      traits: [
        { label: "Format dalle", description: "Le format 327×655 mm apporte la modularité du carreau, parfait pour les lieux de travail et les espaces commerciaux." },
        { label: "Décors techniques", description: "Effets acier bruni, pierre brute et matières contemporaines pour un langage architectural essentiel." },
        { label: "Résistance au passage", description: "Pensé pour le passage intense des bureaux, des stands de salon et des commerces, avec des performances constantes." },
      ],
      uses: ["Aménagement d'expositions", "Contract", "Bureaux", "Magasins"],
    },
    "vision-oxid": {
      description: "Des effets de matière pierre, béton et terrazzo au format dalle pour un design moderne et industriel. Classe maximale de résistance à l'abrasion AC6, protection Hydro contre l'eau stagnante et assemblage technique.",
      storyTitle: "Béton et terrazzo au format du stratifié",
      story: "Vision Oxid répond au désir de sols de matière, béton, pierre, terrazzo vénitien, sur un support qui se pose en quelques jours plutôt qu'en plusieurs semaines. La surface restitue le toucher du matériau d'origine.\n\nUne collection qui prend tout son sens dans les showrooms, les concept stores, les bureaux contemporains : des espaces où l'identité de matière du sol raconte la marque avant même les mots.",
      traits: [
        { label: "Maxi dalle 644×644", description: "Le grand format carré élargit la perception visuelle et réduit le nombre de joints apparents." },
        { label: "Classe AC6", description: "La plus haute résistance à l'abrasion disponible pour les stratifiés : idéale pour les lieux publics et industriels à très fort passage." },
        { label: "Protection Hydro", description: "Protection contre l'eau stagnante de courte durée, essentielle pour les environnements contract les plus exigeants." },
      ],
      uses: ["Contract", "Commerces", "Bureaux", "Espaces industriels"],
    },
  },
};

/** Collection texts in the visitor's language; Italian comes straight from the catalogue data. */
export const laminatoText = (language: string, col: LaminatoCollection): Text => {
  const translated = language === "it" ? undefined : texts[language as Exclude<Lang, "it">]?.[col.slug as Slug];
  return translated ?? {
    description: col.description, storyTitle: col.effectStoryTitle ?? "", story: col.effectStory ?? "",
    traits: col.caratteristiche ?? [], uses: col.applicazioni,
  };
};
