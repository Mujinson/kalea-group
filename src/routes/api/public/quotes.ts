import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { iso, requireDirezione } from "@/lib/phoneRole.server";
import { normalizeQuoteStatus, quoteStatusLabel } from "@/lib/quoteStatus";

// Elenco preventivi con stato; il documento si apre nel CRM, dove viene composto.
export const Route = createFileRoute("/api/public/quotes")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listQuotes",
        output: z.object({
          quotes: z.array(
            z.object({
              id: z.uuid(),
              number: z.string(),
              client: z.string(),
              project: z.string().nullable(),
              total: z.number(),
              status: z.enum(["draft", "sent", "accepted", "converted", "invoiced", "rejected", "expired"]),
              statusLabel: z.string(),
              sentAt: z.iso.datetime({ offset: true }).nullable(),
              createdAt: z.iso.datetime({ offset: true }),
              // Pagina del preventivo nel CRM, da aprire nel browser.
              url: z.string(),
            }),
          ),
        }),
        handler: async ({ supabase, userId, request }) => {
          await requireDirezione(supabase, userId);
          const { data, error } = await supabase
            .from("quotes")
            .select("id, quote_number, client_name, project_name, subject, total_amount, status, sent_date, created_at, tipo:quote_data->>tipo, customers(first_name, last_name, company_name)")
            .order("created_at", { ascending: false })
            .order("id")
            .limit(200);
          if (error) throw error;
          const site = (process.env["LOVABLE_SITE_URL"] || new URL(request.url).origin).replace(/\/$/, "");
          return {
            quotes: (data || []).map((q) => {
              const c = q.customers;
              const customer = c ? c.company_name?.trim() || [c.first_name, c.last_name].filter(Boolean).join(" ").trim() : "";
              return {
                id: q.id,
                number: q.quote_number || "Senza numero",
                client: q.client_name?.trim() || customer || "Cliente da definire",
                project: q.project_name?.trim() || q.subject?.trim() || null,
                total: Number(q.total_amount || 0),
                status: normalizeQuoteStatus(q.status),
                statusLabel: q.status === "in_trattativa" ? "In trattativa" : quoteStatusLabel(q.status),
                sentAt: q.sent_date ? iso(q.sent_date) : null,
                createdAt: iso(q.created_at),
                url: `${site}/admin/preventivi/${(q as { tipo?: string | null }).tipo === "contabilita_v2" ? "contabilita/modifica" : "modifica"}?edit=${q.id}`,
              };
            }),
          };
        },
      }),
    ),
  },
});
