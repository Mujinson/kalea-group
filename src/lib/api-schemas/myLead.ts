import { z } from "zod/v4";

import { LEAD_STATUSES, leadEmailDisplay, sourceLabel } from "@/components/admin/leads/leadConstants";

export const LeadStatus = z.enum(["nuovo", "contattato", "qualificato", "proposta", "negoziazione", "vinto", "perso"]);

export const MyLead = z.object({
  id: z.uuid(),
  code: z.string().nullable(),
  name: z.string(),
  company: z.boolean(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  place: z.string().nullable(),
  project: z.string().nullable(),
  status: LeadStatus,
  statusLabel: z.string(),
  source: z.string().nullable(),
  createdAt: z.iso.datetime({ offset: true }),
});

export const LEAD_COLUMNS =
  "id, code, name, first_name, last_name, company_name, contact_type, phone, email, city, province, project_name, project_type, status, source, created_at";

export interface LeadRow {
  id: string;
  code: string | null;
  name: string | null;
  first_name: string | null;
  last_name: string | null;
  company_name: string | null;
  contact_type: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  province: string | null;
  project_name: string | null;
  project_type: string | null;
  status: string | null;
  source: string | null;
  created_at: string;
}

export const leadStatusLabel = (status: string) => LEAD_STATUSES.find((s) => s.value === status)?.label.replace("Chiuso · ", "") ?? status;

export function toMyLead(l: LeadRow) {
  const person = `${l.first_name || ""} ${l.last_name || ""}`.trim();
  const isCompany = l.contact_type != null && l.contact_type !== "privato" && !!l.company_name?.trim();
  const parsed = LeadStatus.safeParse(l.status);
  const status = parsed.success ? parsed.data : ("nuovo" as const);
  return {
    id: l.id,
    code: l.code?.trim() || null,
    name: (isCompany ? l.company_name?.trim() : person || l.name?.trim()) || l.name?.trim() || "Senza nome",
    company: isCompany,
    phone: l.phone?.trim() || null,
    email: leadEmailDisplay(l.email),
    place: [l.city, l.province].filter(Boolean).join(", ") || null,
    project: l.project_name?.trim() || l.project_type?.trim() || null,
    status,
    statusLabel: leadStatusLabel(status),
    // I lead creati dal telefono non hanno una voce nell'elenco origini del CRM.
    source: l.source ? (l.source === "mobile_app" ? "App telefono" : sourceLabel(l.source)) : null,
    createdAt: new Date(l.created_at).toISOString(),
  };
}
