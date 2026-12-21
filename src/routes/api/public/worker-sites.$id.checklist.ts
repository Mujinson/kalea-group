import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { requireOperaio } from "@/lib/phoneRole.server";

// Spunta (o toglie la spunta) a una voce della checklist del cantiere.
export const Route = createFileRoute("/api/public/worker-sites/$id/checklist")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "setChecklistItem",
        input: z.object({ id: z.uuid(), itemId: z.uuid(), done: z.boolean() }),
        output: z.object({ id: z.uuid(), done: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          await requireOperaio(supabase, userId);
          const patch = input.done ? { completed_at: new Date().toISOString(), completed_by: userId } : { completed_at: null, completed_by: null };
          const { data, error } = await supabase.from("site_checklist_items").update(patch).eq("id", input.itemId).eq("site_id", input.id).select("id, completed_at").maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Voce non trovata");
          return { id: data.id, done: data.completed_at != null };
        },
      }),
    ),
  },
});
