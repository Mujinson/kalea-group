/** About page: the story told around today's offer, in all four languages. */
const it = {
  eyebrow: "Desenzano del Garda", subtitle: "Superfici scelte, portate in cantiere e posate dalle nostre squadre.",
  heroAlt: "Interno luminoso con pavimento in legno", primary: "La nostra storia", secondary: "Parla con noi",
  manifestoLabel: "Il nostro modo", manifesto: "Una superficie non si sceglie su uno scaffale. Si sceglie una volta, con chi poi la posa davvero.",
  storyLabel: "La nostra storia", storyTitle: "Dalla scelta alla posa, un solo interlocutore.",
  story: [
    "Kalēa® ha sede a Desenzano del Garda e lavora sulle superfici della casa e degli spazi di lavoro: parquet, cladding e soffitti, decking e pavimenti sopraelevati.",
    "Selezioniamo i materiali, li portiamo in cantiere e li posiamo con le nostre squadre. Chi ti consiglia è lo stesso che risponde del risultato.",
    "Lavoriamo con privati, architetti e imprese: sopralluogo, campioni sul posto, fornitura, posa e consegna.",
  ],
  storyAlt: "Dettaglio di una superficie in legno",
  stats: { surfaces: "Famiglie di superfici", parquet: "Collezioni di parquet", laminates: "Collezioni di laminati" },
  offerLabel: "Cosa facciamo", offerTitle: "Sei superfici, una sola firma.", offerGallery: "Le superfici Kalēa", discover: "Scopri",
  customersLabel: "Per chi lavoriamo",
};
type Copy = typeof it;
const copies: Record<"it" | "en" | "de" | "fr", Copy> = {
  it,
  en: {
    eyebrow: "Desenzano del Garda", subtitle: "Surfaces selected, brought to site and installed by our own teams.",
    heroAlt: "Bright interior with wooden floor", primary: "Our story", secondary: "Talk to us",
    manifestoLabel: "Our way", manifesto: "A surface is not chosen from a shelf. It is chosen once, with the people who will actually install it.",
    storyLabel: "Our story", storyTitle: "From choice to installation, one point of contact.",
    story: [
      "Kalēa® is based in Desenzano del Garda and works on the surfaces of homes and workplaces: parquet, cladding and ceilings, decking and raised floors.",
      "We select the materials, bring them to site and install them with our own teams. Those who advise you are the same people who answer for the result.",
      "We work with private clients, architects and contractors: site visit, samples on location, supply, installation and handover.",
    ],
    storyAlt: "Close-up of a wooden surface",
    stats: { surfaces: "Surface families", parquet: "Parquet collections", laminates: "Laminate collections" },
    offerLabel: "What we do", offerTitle: "Six surfaces, one signature.", offerGallery: "Kalēa surfaces", discover: "Discover",
    customersLabel: "Who we work for",
  },
  de: {
    eyebrow: "Desenzano del Garda", subtitle: "Oberflächen ausgewählt, auf die Baustelle gebracht und von unseren eigenen Teams verlegt.",
    heroAlt: "Heller Innenraum mit Holzboden", primary: "Unsere Geschichte", secondary: "Sprechen Sie mit uns",
    manifestoLabel: "Unsere Art", manifesto: "Eine Oberfläche wählt man nicht aus dem Regal. Man wählt sie einmal, mit denen, die sie dann wirklich verlegen.",
    storyLabel: "Unsere Geschichte", storyTitle: "Von der Auswahl bis zur Verlegung, ein Ansprechpartner.",
    story: [
      "Kalēa® hat seinen Sitz in Desenzano del Garda und arbeitet an den Oberflächen von Wohn- und Arbeitsräumen: Parkett, Wand- und Deckenverkleidungen, Terrassendielen und Doppelböden.",
      "Wir wählen die Materialien aus, bringen sie auf die Baustelle und verlegen sie mit unseren eigenen Teams. Wer Sie berät, steht auch für das Ergebnis ein.",
      "Wir arbeiten mit Privatkunden, Architekten und Bauunternehmen: Ortstermin, Muster vor Ort, Lieferung, Verlegung und Übergabe.",
    ],
    storyAlt: "Nahaufnahme einer Holzoberfläche",
    stats: { surfaces: "Oberflächenfamilien", parquet: "Parkettkollektionen", laminates: "Laminatkollektionen" },
    offerLabel: "Was wir tun", offerTitle: "Sechs Oberflächen, eine Handschrift.", offerGallery: "Kalēa Oberflächen", discover: "Entdecken",
    customersLabel: "Für wen wir arbeiten",
  },
  fr: {
    eyebrow: "Desenzano del Garda", subtitle: "Des surfaces choisies, livrées sur le chantier et posées par nos propres équipes.",
    heroAlt: "Intérieur lumineux avec sol en bois", primary: "Notre histoire", secondary: "Parlez-nous",
    manifestoLabel: "Notre manière", manifesto: "Une surface ne se choisit pas sur une étagère. Elle se choisit une fois, avec ceux qui la poseront vraiment.",
    storyLabel: "Notre histoire", storyTitle: "Du choix à la pose, un seul interlocuteur.",
    story: [
      "Kalēa® est basée à Desenzano del Garda et travaille sur les surfaces de la maison et des lieux de travail : parquet, bardage et plafonds, terrasses et planchers surélevés.",
      "Nous sélectionnons les matériaux, les livrons sur le chantier et les posons avec nos propres équipes. Celui qui vous conseille est aussi celui qui répond du résultat.",
      "Nous travaillons avec les particuliers, les architectes et les entreprises : visite sur place, échantillons sur site, fourniture, pose et livraison.",
    ],
    storyAlt: "Détail d'une surface en bois",
    stats: { surfaces: "Familles de surfaces", parquet: "Collections de parquet", laminates: "Collections de stratifiés" },
    offerLabel: "Ce que nous faisons", offerTitle: "Six surfaces, une seule signature.", offerGallery: "Les surfaces Kalēa", discover: "Découvrir",
    customersLabel: "Pour qui nous travaillons",
  },
};
export const chiSiamoCopy = (language: string): Copy => copies[language as keyof typeof copies] ?? copies.it;
