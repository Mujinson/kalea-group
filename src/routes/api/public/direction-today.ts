import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { fetchAllRows } from "@/lib/fetchAllRows";
import { phoneDayState, romeDateKey } from "@/lib/phoneDay";
import { iso, requireDirezione } from "@/lib/phoneRole.server";
import { resolveSiteDates } from "@/lib/planner";
import { phaseMatchesFilter, resolveSitePhase, sitePhaseLabel } from "@/lib/sitePhases";
import type { TimeEntry } from "@/lib/timbrature";

const EventType = z.enum(["start_home", "arrive_site", "pause_start", "pause_end", "leave_site", "arrive_home"]);

// La giornata vista dalla direzione: chi ha timbrato, dove, quante ore, e i cantieri aperti.
export const Route = createFileRoute("/api/public/direction-today")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getDirectionToday",
        output: z.object({
          date: z.string(),
          team: z.array(
            z.object({
              workerId: z.uuid(),
              name: z.string(),
              // Ultima tappa timbrata oggi; null = non ha ancora timbrato.
              lastEvent: EventType.nullable(),
              lastEventAt: z.iso.datetime({ offset: true }).nullable(),
              done: z.array(EventType),
              siteMinutes: z.number(),
              travelMinutes: z.number(),
              pauseMinutes: z.number(),
              siteTitle: z.string().nullable(),
              // true = l'ultima timbratura in cantiere risulta lontana dal cantiere.
              outOfSite: z.boolean(),
            }),
          ),
          sites: z.array(
            z.object({
              id: z.uuid(),
              title: z.string(),
              place: z.string().nullable(),
              phase: z.string(),
              running: z.boolean(),
              start: z.string().nullable(),
              end: z.string().nullable(),
            }),
          ),
        }),
        handler: async ({ supabase, userId }) => {
          await requireDirezione(supabase, userId);
          const today = romeDateKey();
          const [workersRes, sitesRes, entries] = await Promise.all([
            supabase.from("workers").select("id, user_id, first_name, last_name, status").is("deleted_at", null).order("first_name"),
            supabase
              .from("construction_sites")
              .select("id, title, city, address, status, phase, start_date, end_date, planned_start_date, planned_end_date")
              .is("archived_at", null),
            fetchAllRows<TimeEntry & { worker_id: string | null }>(
              supabase
                .from("worker_time_entries")
                .select("id, user_id, worker_id, event_type, event_at, event_date, site_id, is_at_site")
                .eq("event_date", today)
                .order("event_at", { ascending: true })
                .order("id"),
            ),
          ]);
          if (workersRes.error) throw workersRes.error;
          if (sitesRes.error) throw sitesRes.error;
          const siteTitle = new Map((sitesRes.data || []).map((s) => [s.id, s.title]));

          const team = (workersRes.data || [])
            .filter((w) => (w.status || "attivo").toLowerCase() !== "inattivo")
            .map((w) => {
              const mine = entries.filter((e) => (w.user_id && e.user_id === w.user_id) || e.worker_id === w.id);
              const state = phoneDayState(mine);
              const last = mine.length ? mine[mine.length - 1]! : null;
              const lastOnSite = [...mine].reverse().find((e) => e.site_id);
              const lastChecked = [...mine].reverse().find((e) => e.is_at_site != null);
              return {
                workerId: w.id,
                name: [w.first_name, w.last_name].filter(Boolean).join(" ").trim() || "Operaio",
                lastEvent: last ? last.event_type : null,
                lastEventAt: last ? iso(last.event_at) : null,
                done: [...new Set(mine.map((e) => e.event_type))],
                siteMinutes: state.siteMinutes,
                travelMinutes: state.travelMinutes,
                pauseMinutes: state.pauseMinutes,
                siteTitle: lastOnSite?.site_id ? (siteTitle.get(lastOnSite.site_id) ?? null) : null,
                outOfSite: lastChecked?.is_at_site === false,
              };
            });

          const sites = (sitesRes.data || [])
            .map((s) => {
              const phase = resolveSitePhase(s.phase, s.status);
              const { start, end } = resolveSiteDates(s);
              return { s, phase, start, end };
            })
            .filter(({ phase }) => phaseMatchesFilter(phase, "in_corso") || phaseMatchesFilter(phase, "programmati"))
            .sort((a, b) => Number(phaseMatchesFilter(b.phase, "in_corso")) - Number(phaseMatchesFilter(a.phase, "in_corso")) || (a.start || "9").localeCompare(b.start || "9"))
            .map(({ s, phase, start, end }) => ({
              id: s.id,
              title: s.title,
              place: [s.address, s.city].filter(Boolean).join(", ") || null,
              phase: sitePhaseLabel(phase),
              running: phaseMatchesFilter(phase, "in_corso"),
              start,
              end,
            }));

          return { date: today, team, sites };
        },
      }),
    ),
  },
});
