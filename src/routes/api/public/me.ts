import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { resolvePhoneRole } from "@/lib/phoneRole.server";

// Chi ha fatto l'accesso e quale sezione dell'app vede.
export const Route = createFileRoute("/api/public/me")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMe",
        output: z.object({
          role: z.enum(["direzione", "operaio", "commerciale", "nessuno"]),
          name: z.string().nullable(),
        }),
        handler: async ({ supabase, userId }) => {
          const role = await resolvePhoneRole(supabase, userId);
          const { data: w } = await supabase.from("workers").select("first_name, last_name").eq("user_id", userId).maybeSingle();
          const name = w ? [w.first_name, w.last_name].filter(Boolean).join(" ").trim() || null : null;
          return { role, name };
        },
      }),
    ),
  },
});
