/** Shared labels of the page kit, in the four site languages. */
const it = {
  scroll: "Scorri",
  drag: "Trascina per esplorare",
  previous: "Precedente",
  next: "Successivo",
  before: "Prima",
  after: "Dopo",
  compare: "Confronta prima e dopo",
  toFill: "Dato da inserire",
  step: "Passo",
  photo: "Foto da inserire",
};
export type KitCopy = typeof it;
const copy: Record<"it" | "en" | "de" | "fr", KitCopy> = {
  it,
  en: { scroll: "Scroll", drag: "Drag to explore", previous: "Previous", next: "Next", before: "Before", after: "After", compare: "Compare before and after", toFill: "Figure to be added", step: "Step", photo: "Photo to be added" },
  de: { scroll: "Scrollen", drag: "Ziehen zum Entdecken", previous: "Zurück", next: "Weiter", before: "Vorher", after: "Nachher", compare: "Vorher und nachher vergleichen", toFill: "Wert folgt", step: "Schritt", photo: "Foto folgt" },
  fr: { scroll: "Défiler", drag: "Faites glisser pour explorer", previous: "Précédent", next: "Suivant", before: "Avant", after: "Après", compare: "Comparer avant et après", toFill: "Donnée à compléter", step: "Étape", photo: "Photo à ajouter" },
};
export const kitCopy = (language: string): KitCopy => copy[language as keyof typeof copy] ?? copy.it;
