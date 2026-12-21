import type { SupabaseClient } from "@supabase/supabase-js";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import type { Database } from "@/integrations/supabase/types";
import { apiError, apiGet, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";
import { LEAD_COLUMNS, LeadStatus, MyLead, leadStatusLabel, toMyLead, type LeadRow } from "@/lib/api-schemas/myLead";
import { iso, requireOperaio } from "@/lib/phoneRole.server";

const ActivityType = z.enum(["note", "call", "email", "whatsapp", "meeting"]);
const TYPE_LABEL: Record<string, string> = { note: "Nota", call: "Chiamata", email: "Email", whatsapp: "WhatsApp", meeting: "Incontro", status_change: "Cambio stato", task: "Attività", sms: "SMS" };

const LeadDetail = MyLead.extend({
  // Dati del contatto e del cantiere già pronti da leggere.
  details: z.array(z.object({ label: z.string(), value: z.string() })),
  siteAddress: z.string().nullable(),
  message: z.string().nullable(),
  activities: z.array(z.object({ id: z.uuid(), kind: z.string(), title: z.string().nullable(), text: z.string().nullable(), at: z.iso.datetime({ offset: true }) })),
});

const DETAIL_COLUMNS = `${LEAD_COLUMNS}, vat_number, profession, website, site_address, site_postal_code, site_city, site_province, message`;
type DetailRow = LeadRow & {
  vat_number: string | null;
  profession: string | null;
  website: string | null;
  site_address: string | null;
  site_postal_code: string | null;
  site_city: string | null;
  site_province: string | null;
  message: string | null;
};

async function loadDetail(supabase: SupabaseClient<Database>, id: string) {
  const [lead, acts] = await Promise.all([
    supabase.from("leads").select(DETAIL_COLUMNS).eq("id", id).maybeSingle(),
    supabase.from("lead_activities").select("id, type, title, description, occurred_at").eq("lead_id", id).order("occurred_at", { ascending: false }).order("id").limit(100),
  ]);
  if (lead.error) throw lead.error;
  if (acts.error) throw acts.error;
  if (!lead.data) throw apiError(404, "Lead non trovato");
  const l = lead.data as unknown as DetailRow;
  const person = `${l.first_name || ""} ${l.last_name || ""}`.trim();
  const details = (
    [
      ["Azienda", l.company_name],
      ["Partita IVA", l.vat_number],
      ["Referente", person],
      ["Professione", l.profession],
      ["Sito", l.website],
    ] as [string, string | null][]
  )
    .filter((p): p is [string, string] => !!p[1]?.trim())
    .map(([label, value]) => ({ label, value: value.trim() }));
  return {
    ...toMyLead(l),
    details,
    siteAddress: [l.site_address, l.site_postal_code, l.site_city, l.site_province].filter(Boolean).join(", ") || null,
    message: l.message?.trim() || null,
    activities: (acts.data || []).map((a) => ({ id: a.id, kind: TYPE_LABEL[a.type] ?? a.type, title: a.title?.trim() || null, text: a.description?.trim() || null, at: iso(a.occurred_at) })),
  };
}

// Scheda di un lead: contatti, stato, e la cronologia di chiamate e note.
export const Route = createFileRoute("/api/public/my-leads/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMyLead",
        input: z.object({ id: z.uuid() }),
        output: LeadDetail,
        handler: async ({ input, supabase, userId }) => {
          await requireOperaio(supabase, userId);
          return loadDetail(supabase, input.id);
        },
      }),
      apiPatch({
        name: "setMyLeadStatus",
        input: z.object({ id: z.uuid(), status: LeadStatus }),
        output: LeadDetail,
        handler: async ({ input, supabase, userId }) => {
          await requireOperaio(supabase, userId);
          const { data: before, error: readError } = await supabase.from("leads").select("status").eq("id", input.id).maybeSingle();
          if (readError) throw readError;
          if (!before) throw apiError(404, "Lead non trovato");
          if (before.status !== input.status) {
            const { data: updated, error } = await supabase.from("leads").update({ status: input.status, last_interaction_at: new Date().toISOString() }).eq("id", input.id).select("id").maybeSingle();
            if (error) throw error;
            if (!updated) throw apiError(403, "Non puoi modificare questo lead");
            const { error: actError } = await supabase.from("lead_activities").insert({
              lead_id: input.id,
              user_id: userId,
              type: "status_change",
              title: `Stato → ${leadStatusLabel(input.status)}`,
              description: `Da ${leadStatusLabel(before.status || "nuovo")} a ${leadStatusLabel(input.status)}`,
            });
            if (actError) console.warn("[phone] lead status activity not saved", actError.message);
          }
          return loadDetail(supabase, input.id);
        },
      }),
      apiPost({
        name: "addLeadActivity",
        input: z.object({ id: z.uuid(), kind: ActivityType, text: z.string().trim().min(1).max(2000) }),
        output: LeadDetail,
        handler: async ({ input, supabase, userId }) => {
          await requireOperaio(supabase, userId);
          const { error } = await supabase.from("lead_activities").insert({ lead_id: input.id, user_id: userId, type: input.kind, description: input.text });
          if (error) throw error;
          await supabase.from("leads").update({ last_interaction_at: new Date().toISOString() }).eq("id", input.id);
          return loadDetail(supabase, input.id);
        },
      }),
    ),
  },
});
