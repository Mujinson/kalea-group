import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { requireDirezione } from "@/lib/phoneRole.server";

// "Segna contattato" come sul CRM; "nuovo" serve all'annullamento subito dopo il tocco.
export const Route = createFileRoute("/api/public/leads/$id/contact")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "setLeadContacted",
        input: z.object({ id: z.uuid(), contacted: z.boolean() }),
        output: z.object({ id: z.uuid(), status: z.string() }),
        handler: async ({ input, supabase, userId }) => {
          await requireDirezione(supabase, userId);
          const { data, error } = await supabase
            .from("leads")
            .update(input.contacted ? { status: "contattato", last_interaction_at: new Date().toISOString() } : { status: "nuovo" })
            .eq("id", input.id)
            .in("status", input.contacted ? ["nuovo"] : ["contattato"])
            .select("id, status")
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Contatto non trovato");
          return { id: data.id, status: data.status || "nuovo" };
        },
      }),
    ),
  },
});
