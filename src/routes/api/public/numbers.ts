import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { requireDirezione } from "@/lib/phoneRole.server";
import { loadSitesFinancials, sumFinancials } from "@/lib/siteFinancials";
import { resolveSitePhase, sitePhaseLabel } from "@/lib/sitePhases";

const Figures = z.object({
  sold: z.number(),
  totalCost: z.number(),
  margin: z.number(),
  marginPct: z.number(),
  invoiced: z.number(),
  collected: z.number(),
  toCollect: z.number(),
});

// Numeri dei cantieri dalla fonte unica del CRM (siteFinancials): nessun ricalcolo qui.
export const Route = createFileRoute("/api/public/numbers")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getNumbers",
        output: z.object({
          totals: Figures.extend({ count: z.number() }),
          sites: z.array(Figures.extend({ id: z.uuid(), title: z.string(), phase: z.string() })),
        }),
        handler: async ({ supabase, userId }) => {
          await requireDirezione(supabase, userId);
          const [fin, sitesRes] = await Promise.all([
            loadSitesFinancials(supabase),
            supabase.from("construction_sites").select("id, title, status, phase, archived_at, created_at").order("created_at", { ascending: false }),
          ]);
          if (sitesRes.error) throw sitesRes.error;
          const rows = (sitesRes.data || []).filter((s) => !s.archived_at && resolveSitePhase(s.phase, s.status) !== "annullato");
          const included = rows.flatMap((s) => {
            const f = fin.get(s.id);
            return f ? [{ s, f }] : [];
          });
          const totals = sumFinancials(included.map((x) => x.f));
          const pick = (f: { sold: number; totalCost: number; margin: number; marginPct: number; invoiced: number; collected: number; toCollect: number }) => ({
            sold: f.sold,
            totalCost: f.totalCost,
            margin: f.margin,
            marginPct: Math.round(f.marginPct * 10) / 10,
            invoiced: f.invoiced,
            collected: f.collected,
            toCollect: f.toCollect,
          });
          return {
            totals: { ...pick(totals), count: totals.count },
            sites: included.map(({ s, f }) => ({ id: s.id, title: s.title, phase: sitePhaseLabel(resolveSitePhase(s.phase, s.status)), ...pick(f) })),
          };
        },
      }),
    ),
  },
});
