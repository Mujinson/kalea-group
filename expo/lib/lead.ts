import type { BadgeTone } from "@/components/kalea/parts";

export const LEAD_TONE: Record<string, BadgeTone> = { nuovo: "accent", contattato: "warn", qualificato: "ok", proposta: "warn", negoziazione: "accent", vinto: "ok", perso: "danger" };

export const LEAD_STATUSES = [
  { value: "nuovo", label: "Nuovo" },
  { value: "contattato", label: "Contattato" },
  { value: "qualificato", label: "Qualificato" },
  { value: "proposta", label: "Proposta" },
  { value: "negoziazione", label: "Negoziazione" },
  { value: "vinto", label: "Vinto" },
  { value: "perso", label: "Perso" },
] as const;

export type LeadStatusValue = (typeof LEAD_STATUSES)[number]["value"];
