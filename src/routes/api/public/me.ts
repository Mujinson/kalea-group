import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { isIbrido, phoneDisplayName, resolvePhoneRole } from "@/lib/phoneRole.server";

// Chi ha fatto l'accesso e quale sezione dell'app vede.
export const Route = createFileRoute("/api/public/me")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMe",
        output: z.object({
          role: z.enum(["direzione", "operaio", "commerciale", "nessuno"]),
          name: z.string().nullable(),
          // Posatore che segue anche i propri lead e le commissioni.
          hybrid: z.boolean(),
          phone: z.string().nullable(),
          // Il preventivo si compone sul CRM: pagina da aprire nel browser.
          quoteUrl: z.string().nullable(),
        }),
        handler: async ({ supabase, userId, request }) => {
          const role = await resolvePhoneRole(supabase, userId);
          const [{ name, phone }, hybrid] = await Promise.all([phoneDisplayName(supabase, userId), role === "operaio" ? isIbrido(supabase, userId) : Promise.resolve(false)]);
          const site = (process.env["LOVABLE_SITE_URL"] || new URL(request.url).origin).replace(/\/$/, "");
          const quoteUrl = role === "operaio" ? `${site}/app/${hybrid ? "ibrido" : "operaio"}/crea-preventivo` : null;
          return { role, name, hybrid, phone, quoteUrl };
        },
      }),
    ),
  },
});
