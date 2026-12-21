import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { romeDateKey } from "@/lib/phoneDay";
import { requireOperaio } from "@/lib/phoneRole.server";
import { resolveSiteDates } from "@/lib/planner";
import { resolveSitePhase, sitePhaseLabel } from "@/lib/sitePhases";

// I cantieri assegnati all'operaio: oggi, in arrivo e conclusi di recente.
export const Route = createFileRoute("/api/public/worker-sites")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listWorkerSites",
        output: z.object({
          sites: z.array(
            z.object({
              id: z.uuid(),
              title: z.string(),
              place: z.string().nullable(),
              start: z.string().nullable(),
              end: z.string().nullable(),
              phase: z.string(),
              when: z.enum(["oggi", "in_arrivo", "concluso"]),
              notes: z.string().nullable(),
              latitude: z.number().nullable(),
              longitude: z.number().nullable(),
              client: z.string().nullable(),
              clientPhone: z.string().nullable(),
              product: z.string().nullable(),
            }),
          ),
        }),
        handler: async ({ supabase, userId }) => {
          await requireOperaio(supabase, userId);
          const { data, error } = await supabase
            .from("site_workers")
            .select("site_id, construction_sites(id, title, city, address, latitude, longitude, status, phase, worker_notes, contact_name, contact_surname, contact_phone, product_model, start_date, end_date, planned_start_date, planned_end_date, archived_at)")
            .eq("worker_user_id", userId)
            .eq("is_active", true);
          if (error) throw error;
          const today = romeDateKey();
          const seen = new Set<string>();
          const sites = [];
          for (const row of data || []) {
            const s = row.construction_sites;
            if (!s || s.archived_at || seen.has(s.id)) continue;
            seen.add(s.id);
            const { start, end } = resolveSiteDates(s);
            const when = end && end < today ? ("concluso" as const) : start && start > today ? ("in_arrivo" as const) : ("oggi" as const);
            sites.push({
              id: s.id,
              title: s.title,
              place: [s.address, s.city].filter(Boolean).join(", ") || null,
              start,
              end,
              phase: sitePhaseLabel(resolveSitePhase(s.phase, s.status)),
              when,
              notes: s.worker_notes?.trim() || null,
              latitude: s.latitude != null ? Number(s.latitude) : null,
              longitude: s.longitude != null ? Number(s.longitude) : null,
              client: [s.contact_name, s.contact_surname].filter(Boolean).join(" ").trim() || null,
              clientPhone: s.contact_phone?.trim() || null,
              product: s.product_model?.trim() || null,
            });
          }
          const order = { oggi: 0, in_arrivo: 1, concluso: 2 };
          sites.sort((a, b) => order[a.when] - order[b.when] || (a.start || "").localeCompare(b.start || ""));
          return { sites };
        },
      }),
    ),
  },
});
