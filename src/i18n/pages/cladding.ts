/** Copy of the Cladding & Ceiling page. `Record<Lang, typeof it>` makes a missing key in any language a type error. */
const it = {
  seoTitle: "Cladding & Ceiling in legno interno ed esterno | Kalēa®",
  seoDesc: "Rivestimenti in legno a doghe per pareti interne e facciate esterne: progettazione, fornitura e posa Kalēa® in tutta Italia.",
  hero: {
    eyebrow: "Pareti, soffitti, facciate",
    title: "Cladding & Ceiling",
    subtitle: "Rivestimenti in legno a doghe per pareti interne e facciate esterne, progettati e posati dalle nostre squadre.",
    primary: "Scopri le essenze",
    secondary: "Richiedi un sopralluogo",
    alt: "Parete rivestita in doghe di legno in un soggiorno con parquet a spina",
  },
  manifesto: {
    eyebrow: "L'idea",
    text: "Il legno non si ferma al pavimento. Sale sulla parete, attraversa il soffitto, esce in facciata: la stessa materia, un unico gesto.",
  },
  duo: {
    eyebrow: "Dentro e fuori",
    title: "Due pelli, la stessa mano.",
    inTitle: "Cladding interno",
    inText: "Pareti, boiserie, testate letto e controsoffitti in legno a doghe. Calore, acustica migliore e continuità con il parquet: lo stesso legno dal pavimento alla parete.",
    inPoints: ["Pareti e boiserie a doghe", "Controsoffitti in legno", "Abbinamento con il parquet", "Posa su listelli o a colla"],
    outTitle: "Cladding esterno",
    outText: "Facciate ventilate e rivestimenti esterni in legno trattato per resistere a sole, pioggia e gelo. Sottostruttura, ventilazione e fissaggi a scomparsa curati dalle nostre squadre.",
    outPoints: ["Facciate ventilate a doghe", "Legni durabili e termotrattati", "Fissaggi a scomparsa", "Abbinamento con il decking"],
  },
  story: {
    eyebrow: "Il metodo",
    title: "Cosa c'è dietro una doga.",
    steps: [
      { label: "Sottostruttura", title: "Si parte da ciò che non si vede.", text: "Listelli e orditura messi in bolla, a parete o a soffitto: è la sottostruttura a decidere quanto resterà dritta ogni doga." },
      { label: "Ventilazione", title: "L'aria passa dietro.", text: "In facciata lasciamo una camera ventilata tra legno e muro, così l'umidità non resta intrappolata." },
      { label: "Fissaggi", title: "Nessuna vite a vista.", text: "Fissaggi a scomparsa all'esterno, listelli o colla all'interno: resta solo il ritmo delle doghe." },
      { label: "Continuità", title: "Dal pavimento alla parete.", text: "Abbiniamo il cladding al parquet dentro casa e al decking fuori: lo stesso legno, senza stacchi." },
    ],
    alts: ["Parete interna a doghe sottili", "Facciata e copertura rivestite in legno", "Facciata in doghe verticali accanto a una terrazza", "Parete a doghe abbinata al parquet"],
  },
  specs: {
    eyebrow: "In sintesi",
    title: "Come lo posiamo.",
    note: "Essenza, passo delle doghe e finitura si scelgono insieme, con i campioni in mano.",
    rows: [
      { label: "Interno", values: ["Pareti, boiserie, testate letto", "Controsoffitti", "Posa su listelli o a colla"] },
      { label: "Esterno", values: ["Facciate ventilate a doghe", "Fissaggi a scomparsa"] },
      { label: "Abbinamenti", values: ["Parquet all'interno", "Decking all'esterno"] },
      { label: "Servizio", values: ["Progettazione, fornitura e posa", "In tutta Italia"] },
    ],
    cta: "Chiedi i campioni",
  },
  cta: {
    eyebrow: "Dal sopralluogo alla posa",
    title: "Portiamo il legno in parete.",
    text: "Veniamo a vedere il muro o la facciata, portiamo i campioni e ti consegniamo un preventivo chiaro.",
    primary: "Richiedi un sopralluogo",
    secondary: "Vedi il decking",
    alt: "Casa con facciata in legno e terrazza al tramonto",
  },
};
export type CladdingCopy = typeof it;

const en: CladdingCopy = {
  seoTitle: "Cladding & Ceiling: indoor and outdoor wood | Kalēa®",
  seoDesc: "Slatted wood cladding for interior walls and exterior façades: design, supply and installation by Kalēa® across Italy.",
  hero: { eyebrow: "Walls, ceilings, façades", title: "Cladding & Ceiling", subtitle: "Slatted wood cladding for interior walls and exterior façades, designed and installed by our own crews.", primary: "See the woods", secondary: "Request a site visit", alt: "Wall clad in wooden slats in a living room with herringbone parquet" },
  manifesto: { eyebrow: "The idea", text: "Wood does not stop at the floor. It climbs the wall, crosses the ceiling and steps out onto the façade: one material, one gesture." },
  duo: {
    eyebrow: "Inside and out", title: "Two skins, the same hand.",
    inTitle: "Indoor cladding", inText: "Walls, panelling, headboards and ceilings in slatted wood. Warmth, better acoustics and continuity with the parquet: the same wood from floor to wall.",
    inPoints: ["Slatted walls and panelling", "Wooden ceilings", "Matched with the parquet", "Batten or glue installation"],
    outTitle: "Outdoor cladding", outText: "Ventilated façades and exterior wood cladding treated to withstand sun, rain and frost. Substructure, ventilation and hidden fixings handled by our crews.",
    outPoints: ["Slatted ventilated façades", "Durable and thermo-treated woods", "Hidden fixings", "Matched with the decking"],
  },
  story: {
    eyebrow: "The method", title: "What lies behind a slat.",
    steps: [
      { label: "Substructure", title: "It starts with what you cannot see.", text: "Battens and framing set level, on a wall or a ceiling: the substructure decides how straight every slat will stay." },
      { label: "Ventilation", title: "Air flows behind.", text: "On façades we leave a ventilated cavity between wood and wall, so moisture is never trapped." },
      { label: "Fixings", title: "No visible screws.", text: "Hidden fixings outdoors, battens or glue indoors: only the rhythm of the slats remains." },
      { label: "Continuity", title: "From floor to wall.", text: "We match the cladding with the parquet indoors and the decking outdoors: the same wood, without a break." },
    ],
    alts: ["Interior wall with thin slats", "Façade and roof clad in wood", "Vertical slat façade beside a terrace", "Slatted wall matched with the parquet"],
  },
  specs: {
    eyebrow: "At a glance", title: "How we install it.", note: "Wood, slat spacing and finish are chosen together, with the samples in your hands.",
    rows: [
      { label: "Indoor", values: ["Walls, panelling, headboards", "Ceilings", "Batten or glue installation"] },
      { label: "Outdoor", values: ["Slatted ventilated façades", "Hidden fixings"] },
      { label: "Matching", values: ["Parquet indoors", "Decking outdoors"] },
      { label: "Service", values: ["Design, supply and installation", "Across Italy"] },
    ],
    cta: "Ask for samples",
  },
  cta: { eyebrow: "From site visit to installation", title: "We bring wood to the wall.", text: "We come to see the wall or the façade, bring the samples and hand you a clear quote.", primary: "Request a site visit", secondary: "See the decking", alt: "House with a wooden façade and terrace at sunset" },
};

const de: CladdingCopy = {
  seoTitle: "Cladding & Ceiling aus Holz, innen und außen | Kalēa®",
  seoDesc: "Holzverkleidungen mit Leisten für Innenwände und Fassaden: Planung, Lieferung und Montage von Kalēa® in ganz Italien.",
  hero: { eyebrow: "Wände, Decken, Fassaden", title: "Cladding & Ceiling", subtitle: "Holzverkleidungen mit Leisten für Innenwände und Fassaden, geplant und montiert von unseren eigenen Teams.", primary: "Hölzer entdecken", secondary: "Vor-Ort-Termin anfragen", alt: "Mit Holzleisten verkleidete Wand in einem Wohnzimmer mit Fischgrätparkett" },
  manifesto: { eyebrow: "Die Idee", text: "Holz endet nicht am Boden. Es steigt die Wand hinauf, zieht über die Decke und tritt an die Fassade: ein Material, eine Geste." },
  duo: {
    eyebrow: "Innen und außen", title: "Zwei Hüllen, dieselbe Hand.",
    inTitle: "Verkleidung innen", inText: "Wände, Paneele, Kopfteile und Decken aus Holzleisten. Wärme, bessere Akustik und Kontinuität mit dem Parkett: dasselbe Holz vom Boden bis zur Wand.",
    inPoints: ["Wände und Paneele mit Leisten", "Holzdecken", "Passend zum Parkett", "Montage auf Latten oder verklebt"],
    outTitle: "Verkleidung außen", outText: "Hinterlüftete Fassaden und Außenverkleidungen aus behandeltem Holz, beständig gegen Sonne, Regen und Frost. Unterkonstruktion, Belüftung und verdeckte Befestigung durch unsere Teams.",
    outPoints: ["Hinterlüftete Leistenfassaden", "Langlebige und thermobehandelte Hölzer", "Verdeckte Befestigung", "Passend zur Terrasse"],
  },
  story: {
    eyebrow: "Die Methode", title: "Was hinter einer Leiste steckt.",
    steps: [
      { label: "Unterkonstruktion", title: "Es beginnt mit dem Unsichtbaren.", text: "Latten und Tragwerk, exakt ausgerichtet, an Wand oder Decke: Die Unterkonstruktion entscheidet, wie gerade jede Leiste bleibt." },
      { label: "Hinterlüftung", title: "Die Luft zieht dahinter durch.", text: "An der Fassade lassen wir einen belüfteten Hohlraum zwischen Holz und Mauer, damit keine Feuchtigkeit eingeschlossen wird." },
      { label: "Befestigung", title: "Keine sichtbare Schraube.", text: "Verdeckte Befestigung außen, Latten oder Kleber innen: Es bleibt nur der Rhythmus der Leisten." },
      { label: "Kontinuität", title: "Vom Boden bis zur Wand.", text: "Wir stimmen die Verkleidung innen auf das Parkett und außen auf die Terrasse ab: dasselbe Holz, ohne Bruch." },
    ],
    alts: ["Innenwand mit schmalen Leisten", "Mit Holz verkleidete Fassade und Dachfläche", "Fassade aus senkrechten Leisten neben einer Terrasse", "Leistenwand passend zum Parkett"],
  },
  specs: {
    eyebrow: "Auf einen Blick", title: "So montieren wir.", note: "Holzart, Leistenabstand und Oberfläche wählen wir gemeinsam, mit den Mustern in der Hand.",
    rows: [
      { label: "Innen", values: ["Wände, Paneele, Kopfteile", "Decken", "Montage auf Latten oder verklebt"] },
      { label: "Außen", values: ["Hinterlüftete Leistenfassaden", "Verdeckte Befestigung"] },
      { label: "Kombination", values: ["Parkett innen", "Terrasse außen"] },
      { label: "Leistung", values: ["Planung, Lieferung und Montage", "In ganz Italien"] },
    ],
    cta: "Muster anfragen",
  },
  cta: { eyebrow: "Vom Ortstermin bis zur Montage", title: "Wir bringen Holz an die Wand.", text: "Wir sehen uns Wand oder Fassade an, bringen die Muster mit und übergeben ein klares Angebot.", primary: "Vor-Ort-Termin anfragen", secondary: "Zum Decking", alt: "Haus mit Holzfassade und Terrasse bei Sonnenuntergang" },
};

const fr: CladdingCopy = {
  seoTitle: "Cladding & Ceiling en bois, intérieur et extérieur | Kalēa®",
  seoDesc: "Bardage bois à lames pour murs intérieurs et façades : conception, fourniture et pose par Kalēa® dans toute l'Italie.",
  hero: { eyebrow: "Murs, plafonds, façades", title: "Cladding & Ceiling", subtitle: "Bardage bois à lames pour murs intérieurs et façades, conçu et posé par nos propres équipes.", primary: "Découvrir les essences", secondary: "Demander une visite", alt: "Mur habillé de lames de bois dans un séjour avec parquet à chevrons" },
  manifesto: { eyebrow: "L'idée", text: "Le bois ne s'arrête pas au sol. Il monte sur le mur, traverse le plafond, sort en façade : une seule matière, un seul geste." },
  duo: {
    eyebrow: "Dedans et dehors", title: "Deux peaux, la même main.",
    inTitle: "Bardage intérieur", inText: "Murs, lambris, têtes de lit et plafonds en lames de bois. Chaleur, meilleure acoustique et continuité avec le parquet : le même bois du sol au mur.",
    inPoints: ["Murs et lambris à lames", "Plafonds en bois", "Assorti au parquet", "Pose sur tasseaux ou collée"],
    outTitle: "Bardage extérieur", outText: "Façades ventilées et bardages extérieurs en bois traité pour résister au soleil, à la pluie et au gel. Ossature, ventilation et fixations invisibles réalisées par nos équipes.",
    outPoints: ["Façades ventilées à lames", "Bois durables et thermo-traités", "Fixations invisibles", "Assorti à la terrasse"],
  },
  story: {
    eyebrow: "La méthode", title: "Ce qu'il y a derrière une lame.",
    steps: [
      { label: "Ossature", title: "Tout commence par ce qu'on ne voit pas.", text: "Tasseaux et ossature mis de niveau, au mur ou au plafond : c'est l'ossature qui décide si chaque lame restera droite." },
      { label: "Ventilation", title: "L'air circule derrière.", text: "En façade, nous laissons une lame d'air ventilée entre le bois et le mur, pour que l'humidité ne reste jamais piégée." },
      { label: "Fixations", title: "Aucune vis apparente.", text: "Fixations invisibles à l'extérieur, tasseaux ou colle à l'intérieur : il ne reste que le rythme des lames." },
      { label: "Continuité", title: "Du sol au mur.", text: "Nous assortissons le bardage au parquet à l'intérieur et à la terrasse à l'extérieur : le même bois, sans rupture." },
    ],
    alts: ["Mur intérieur à lames fines", "Façade et toiture habillées de bois", "Façade à lames verticales près d'une terrasse", "Mur à lames assorti au parquet"],
  },
  specs: {
    eyebrow: "En bref", title: "Comment nous posons.", note: "Essence, entraxe des lames et finition se choisissent ensemble, échantillons en main.",
    rows: [
      { label: "Intérieur", values: ["Murs, lambris, têtes de lit", "Plafonds", "Pose sur tasseaux ou collée"] },
      { label: "Extérieur", values: ["Façades ventilées à lames", "Fixations invisibles"] },
      { label: "Associations", values: ["Parquet à l'intérieur", "Terrasse à l'extérieur"] },
      { label: "Service", values: ["Conception, fourniture et pose", "Dans toute l'Italie"] },
    ],
    cta: "Demander des échantillons",
  },
  cta: { eyebrow: "De la visite à la pose", title: "Nous portons le bois au mur.", text: "Nous venons voir le mur ou la façade, apportons les échantillons et vous remettons un devis clair.", primary: "Demander une visite", secondary: "Voir le decking", alt: "Maison avec façade en bois et terrasse au coucher du soleil" },
};

const copy: Record<"it" | "en" | "de" | "fr", CladdingCopy> = { it, en, de, fr };
export const claddingCopy = (language: string): CladdingCopy => copy[language as keyof typeof copy] ?? copy.it;
