import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { PHOTO_BASE64_MAX, uploadSitePhoto } from "@/lib/phonePhotos.server";
import { phoneDisplayName, requireOperaio } from "@/lib/phoneRole.server";

// Segnalazione di un problema in cantiere, sempre con una foto.
export const Route = createFileRoute("/api/public/worker-sites/$id/issues")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "reportSiteIssue",
        input: z.object({
          id: z.uuid(),
          issueType: z.enum(["materiale_mancante", "problema_tecnico", "ritardo", "cliente_assente", "altro"]),
          description: z.string().trim().max(2000).optional(),
          imageBase64: z.string().min(100).max(PHOTO_BASE64_MAX),
        }),
        output: z.object({ id: z.uuid() }),
        handler: async ({ input, supabase, userId }) => {
          await requireOperaio(supabase, userId);
          const [file, who] = await Promise.all([uploadSitePhoto(supabase, input.id, "issue", input.imageBase64), phoneDisplayName(supabase, userId)]);
          const { data, error } = await supabase
            .from("site_issues")
            .insert({ site_id: input.id, reported_by: userId, reporter_name: who.name || "Operaio", issue_type: input.issueType, description: input.description || null, photo_url: file.url })
            .select("id")
            .single();
          if (error) throw error;
          return { id: data.id };
        },
      }),
    ),
  },
});
