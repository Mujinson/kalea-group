/** New copy of the Outdoor (Externo / decking) page; the rest stays in the `externo.*` keys of translations.ts. */
const it = {
  hero: { eyebrow: "Decking e spazi esterni", primary: "Scopri le collezioni", secondary: "Richiedi un sopralluogo", alt: "Terrazza in decking e facciata in legno al tramonto" },
  collections: {
    eyebrow: "Le collezioni",
    title: "Le Collezioni Outdoor",
    text: "Composito, WPC e vero legno: trascina e trova la superficie per il tuo esterno.",
    galleryLabel: "Collezioni outdoor",
    finishes: "Vedi le finiture",
    ask: "Richiedi informazioni",
    taglines: { compact: "Doghe compatte effetto pietra", pacto: "WPC eolico, tonalità mediterranee", real: "Vero legno tropicale per esterni" } as Record<string, string>,
  },
  stats: { collections: "Collezioni outdoor", woods: "Essenze per il decking", finishes: "Finiture Externo" },
  lifestyle: { poolAlt: "Terrazza in decking chiaro con area lounge", terraceAlt: "Terrazza in decking scuro con vista sulle montagne" },
  finishes: { eyebrow: "Finiture", zoom: "Ingrandisci" },
  cta: { secondary: "Vedi il cladding", alt: "Terrazza in decking con area lounge" },
};
export type ExternoCopy = typeof it;

const copy: Record<"it" | "en" | "de" | "fr", ExternoCopy> = {
  it,
  en: {
    hero: { eyebrow: "Decking and outdoor spaces", primary: "See the collections", secondary: "Request a site visit", alt: "Decking terrace and wooden façade at sunset" },
    collections: { eyebrow: "The collections", title: "Outdoor Collections", text: "Composite, WPC and real wood: drag and find the surface for your outdoor space.", galleryLabel: "Outdoor collections", finishes: "See the finishes", ask: "Request information", taglines: { compact: "Compact stone-effect boards", pacto: "WPC in Mediterranean island tones", real: "Real tropical wood for outdoors" } },
    stats: { collections: "Outdoor collections", woods: "Woods for decking", finishes: "Externo finishes" },
    lifestyle: { poolAlt: "Light decking terrace with lounge area", terraceAlt: "Dark decking terrace with a mountain view" },
    finishes: { eyebrow: "Finishes", zoom: "Enlarge" },
    cta: { secondary: "See the cladding", alt: "Decking terrace with lounge area" },
  },
  de: {
    hero: { eyebrow: "Decking und Außenbereiche", primary: "Kollektionen entdecken", secondary: "Vor-Ort-Termin anfragen", alt: "Terrasse aus Holzdielen und Holzfassade bei Sonnenuntergang" },
    collections: { eyebrow: "Die Kollektionen", title: "Outdoor-Kollektionen", text: "Verbundwerkstoff, WPC und echtes Holz: ziehen und die Oberfläche für Ihren Außenbereich finden.", galleryLabel: "Outdoor-Kollektionen", finishes: "Oberflächen ansehen", ask: "Informationen anfragen", taglines: { compact: "Kompakte Dielen in Steinoptik", pacto: "WPC in mediterranen Inseltönen", real: "Echtes Tropenholz für außen" } },
    stats: { collections: "Outdoor-Kollektionen", woods: "Hölzer für Terrassen", finishes: "Externo-Oberflächen" },
    lifestyle: { poolAlt: "Helle Terrasse mit Loungebereich", terraceAlt: "Dunkle Terrasse mit Bergblick" },
    finishes: { eyebrow: "Oberflächen", zoom: "Vergrößern" },
    cta: { secondary: "Zum Cladding", alt: "Terrasse mit Loungebereich" },
  },
  fr: {
    hero: { eyebrow: "Decking et espaces extérieurs", primary: "Découvrir les collections", secondary: "Demander une visite", alt: "Terrasse en bois et façade en bois au coucher du soleil" },
    collections: { eyebrow: "Les collections", title: "Collections Outdoor", text: "Composite, WPC et bois véritable : faites glisser et trouvez la surface de votre extérieur.", galleryLabel: "Collections outdoor", finishes: "Voir les finitions", ask: "Demander des informations", taglines: { compact: "Lames compactes effet pierre", pacto: "WPC aux teintes des îles méditerranéennes", real: "Bois tropical véritable pour l'extérieur" } },
    stats: { collections: "Collections outdoor", woods: "Essences pour terrasse", finishes: "Finitions Externo" },
    lifestyle: { poolAlt: "Terrasse claire avec espace lounge", terraceAlt: "Terrasse foncée avec vue sur les montagnes" },
    finishes: { eyebrow: "Finitions", zoom: "Agrandir" },
    cta: { secondary: "Voir le cladding", alt: "Terrasse avec espace lounge" },
  },
};
export const externoCopy = (language: string): ExternoCopy => copy[language as keyof typeof copy] ?? copy.it;
