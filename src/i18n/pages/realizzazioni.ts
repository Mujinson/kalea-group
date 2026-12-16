/** Projects page: labels added with the page kit, in all four languages. */
const it = { eyebrow: "Progetti", title: "Realizzazioni", heroAlt: "Soggiorno con pavimento in legno e grandi vetrate", primary: "Guarda i progetti", secondary: "Richiedi un sopralluogo", manifestoLabel: "Gli spazi", filter: "Filtra per ambiente", projects: "progetti" };
type Copy = typeof it;
const copies: Record<"it" | "en" | "de" | "fr", Copy> = {
  it,
  en: { eyebrow: "Projects", title: "Projects", heroAlt: "Living room with wooden floor and large windows", primary: "See the projects", secondary: "Request a site visit", manifestoLabel: "The spaces", filter: "Filter by room", projects: "projects" },
  de: { eyebrow: "Projekte", title: "Projekte", heroAlt: "Wohnzimmer mit Holzboden und großen Fenstern", primary: "Projekte ansehen", secondary: "Ortstermin anfragen", manifestoLabel: "Die Räume", filter: "Nach Raum filtern", projects: "Projekte" },
  fr: { eyebrow: "Projets", title: "Réalisations", heroAlt: "Séjour avec sol en bois et grandes baies vitrées", primary: "Voir les projets", secondary: "Demander une visite", manifestoLabel: "Les espaces", filter: "Filtrer par pièce", projects: "projets" },
};
export const realizzazioniCopy = (language: string): Copy => copies[language as keyof typeof copies] ?? copies.it;
