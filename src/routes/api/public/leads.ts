import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { iso, requireDirezione } from "@/lib/phoneRole.server";
import { CALLBACK_CONSENT, CALLBACK_SOURCE, callbackInterest, callbackRequest, callbackTiming, urgentCallbacks, type CallbackLead } from "@/lib/urgentCallbacks";

const Lead = z.object({
  id: z.uuid(),
  name: z.string(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  city: z.string().nullable(),
  request: z.string().nullable(),
  interest: z.string().nullable(),
  timing: z.string().nullable(),
  status: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
});

const COLUMNS = "id, name, phone, email, city, message, notes, project_sqm, created_at, source, status, do_not_contact, archived_at, deleted_at";

const toLead = (l: CallbackLead) => ({
  id: l.id,
  name: (l.name || "").trim() || "Senza nome",
  phone: l.phone?.trim() || null,
  email: l.email?.trim() || null,
  city: l.city?.trim() || null,
  request: callbackRequest(l).slice(0, 400) || null,
  interest: callbackInterest(l) || null,
  timing: callbackTiming(l) || null,
  status: l.status || "nuovo",
  createdAt: iso(l.created_at),
});

// Richiami urgenti (stessa regola del riquadro "Da richiamare subito") e ultimi contatti arrivati.
export const Route = createFileRoute("/api/public/leads")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listLeads",
        output: z.object({ urgent: z.array(Lead), recent: z.array(Lead) }),
        handler: async ({ supabase, userId }) => {
          await requireDirezione(supabase, userId);
          const [urgentRes, recentRes] = await Promise.all([
            supabase
              .from("leads")
              .select(COLUMNS)
              .eq("source", CALLBACK_SOURCE)
              .eq("status", "nuovo")
              .ilike("notes", `%${CALLBACK_CONSENT}%`)
              .is("archived_at", null)
              .is("deleted_at", null)
              .order("created_at", { ascending: true })
              .order("id")
              .limit(100),
            supabase
              .from("leads")
              .select(COLUMNS)
              .is("archived_at", null)
              .is("deleted_at", null)
              .order("created_at", { ascending: false })
              .order("id")
              .limit(40),
          ]);
          if (urgentRes.error) throw urgentRes.error;
          if (recentRes.error) throw recentRes.error;
          const urgent = urgentCallbacks((urgentRes.data || []) as CallbackLead[]);
          const urgentIds = new Set(urgent.map((l) => l.id));
          return {
            urgent: urgent.map(toLead),
            recent: ((recentRes.data || []) as CallbackLead[]).filter((l) => !urgentIds.has(l.id)).map(toLead),
          };
        },
      }),
    ),
  },
});
