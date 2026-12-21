import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { iso, requireOperaio } from "@/lib/phoneRole.server";

const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const Request = z.object({
  id: z.uuid(),
  kind: z.string(),
  kindLabel: z.string(),
  start: z.string(),
  end: z.string(),
  status: z.enum(["pending", "approved", "rejected"]),
  decisionNote: z.string().nullable(),
  createdAt: z.iso.datetime({ offset: true }),
});
const KIND_LABEL: Record<string, string> = { ferie: "Ferie", malattia: "Malattia", permesso: "Permesso", indisponibile: "Indisponibile" };
const COLUMNS = "id, kind, start_date, end_date, status, decision_note, created_at";
type Row = { id: string; kind: string; start_date: string; end_date: string; status: string; decision_note: string | null; created_at: string };
const toRequest = (r: Row) => ({
  id: r.id,
  kind: r.kind,
  kindLabel: KIND_LABEL[r.kind] ?? r.kind,
  start: r.start_date,
  end: r.end_date,
  status: r.status === "approved" ? ("approved" as const) : r.status === "rejected" ? ("rejected" as const) : ("pending" as const),
  decisionNote: r.decision_note?.trim() || null,
  createdAt: iso(r.created_at),
});

// Ferie, malattia, permessi: richieste dell'operaio e risposta della direzione.
export const Route = createFileRoute("/api/public/time-off")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listTimeOff",
        output: z.object({ requests: z.array(Request) }),
        handler: async ({ supabase, userId }) => {
          await requireOperaio(supabase, userId);
          const { data, error } = await supabase.from("time_off_requests").select(COLUMNS).eq("user_id", userId).order("created_at", { ascending: false }).order("id").limit(30);
          if (error) throw error;
          return { requests: (data || []).map(toRequest) };
        },
      }),
      apiPost({
        name: "requestTimeOff",
        input: z.object({ kind: z.enum(["ferie", "malattia", "permesso", "indisponibile"]), start: Day, end: Day, note: z.string().trim().max(1000).optional() }),
        output: Request,
        handler: async ({ input, supabase, userId }) => {
          await requireOperaio(supabase, userId);
          if (input.end < input.start) throw apiError(400, "DATE_NON_VALIDE");
          const { data, error } = await supabase
            .from("time_off_requests")
            .insert({ user_id: userId, kind: input.kind, start_date: input.start, end_date: input.end, note: input.note || null, status: "pending" })
            .select(COLUMNS)
            .single();
          if (error) throw error;
          return toRequest(data);
        },
      }),
    ),
  },
});
