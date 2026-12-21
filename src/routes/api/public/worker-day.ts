import { createFileRoute } from "@tanstack/react-router";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod/v4";

import type { Database } from "@/integrations/supabase/types";
import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { fetchAllRows } from "@/lib/fetchAllRows";
import { haversineMeters } from "@/lib/geo";
import { isPauseTooShortError } from "@/lib/pauseRule";
import { isExpectedEvent, nextWorkingDay, phoneDayState, romeDateKey } from "@/lib/phoneDay";
import { iso, requireOperaio } from "@/lib/phoneRole.server";
import { resolveSiteDates } from "@/lib/planner";
import { summarizeDay, type TimeEntry } from "@/lib/timbrature";

const EventType = z.enum(["start_home", "arrive_site", "pause_start", "pause_end", "leave_site", "arrive_home"]);

const WorkerDay = z.object({
  date: z.string(),
  entries: z.array(
    z.object({
      id: z.uuid(),
      type: EventType,
      at: z.iso.datetime({ offset: true }),
      // false = timbrata lontano dal cantiere; null = posizione non disponibile.
      atSite: z.boolean().nullable(),
      hasPosition: z.boolean(),
    }),
  ),
  nextEvent: EventType.nullable(),
  pauseEndAllowedAt: z.iso.datetime({ offset: true }).nullable(),
  minPauseMinutes: z.number(),
  dayClosed: z.boolean(),
  siteMinutes: z.number(),
  travelMinutes: z.number(),
  pauseMinutes: z.number(),
  site: z.object({ id: z.uuid(), title: z.string(), place: z.string().nullable() }).nullable(),
  month: z.object({ siteMinutes: z.number(), travelMinutes: z.number(), days: z.number() }),
  // Saluto di fine giornata: "A domani", "A lunedì", "Buone ferie".
  farewell: z.string(),
});

type Db = SupabaseClient<Database>;
const SITE_EVENTS = ["arrive_site", "pause_start", "pause_end", "leave_site"];
const SITE_RADIUS_M = 200;
const ENTRY_COLUMNS = "id, user_id, event_type, event_at, event_date, latitude, longitude, accuracy_m, site_id, distance_from_site_m, is_at_site, notes";

async function assignedSite(supabase: Db, userId: string, today: string) {
  const { data, error } = await supabase
    .from("site_workers")
    .select("site_id, construction_sites(id, title, city, address, latitude, longitude, status, start_date, end_date, planned_start_date, planned_end_date, archived_at)")
    .eq("worker_user_id", userId)
    .eq("is_active", true);
  if (error) throw error;
  for (const row of data || []) {
    const s = row.construction_sites;
    if (!s || s.archived_at) continue;
    const { start, end } = resolveSiteDates(s);
    if ((!start || start <= today) && (!end || end >= today)) return s;
  }
  return null;
}

async function loadDay(supabase: Db, userId: string) {
  const today = romeDateKey();
  const monthStart = `${today.slice(0, 7)}-01`;
  const [rows, site] = await Promise.all([
    fetchAllRows<TimeEntry>(
      supabase.from("worker_time_entries").select(ENTRY_COLUMNS).eq("user_id", userId).gte("event_date", monthStart).lte("event_date", today).order("event_at", { ascending: true }).order("id"),
    ),
    assignedSite(supabase, userId, today),
  ]);
  const byDay = new Map<string, TimeEntry[]>();
  for (const r of rows) byDay.set(r.event_date, [...(byDay.get(r.event_date) || []), r]);
  const todayEntries = byDay.get(today) || [];
  const month = { siteMinutes: 0, travelMinutes: 0, days: 0 };
  for (const dayEntries of byDay.values()) {
    const s = summarizeDay(dayEntries);
    month.siteMinutes += s.siteMinutes;
    month.travelMinutes += s.travelMinutes;
    if (s.siteMinutes > 0) month.days += 1;
  }
  return { today, todayEntries, site, month };
}

async function farewell(supabase: Db, userId: string): Promise<string> {
  const next = nextWorkingDay();
  const key = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`;
  const { data } = await supabase.from("time_off_requests").select("id").eq("user_id", userId).eq("status", "approved").lte("start_date", key).gte("end_date", key).limit(1);
  if ((data || []).length > 0) return "Buone ferie";
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (tomorrow.toDateString() === next.toDateString()) return "A domani";
  return `A ${next.toLocaleDateString("it-IT", { weekday: "long" })}`;
}

async function buildDay(supabase: Db, userId: string) {
  const { today, todayEntries, site, month } = await loadDay(supabase, userId);
  const state = phoneDayState(todayEntries);
  return {
    date: today,
    entries: todayEntries.map((e) => ({
      id: e.id,
      type: e.event_type,
      at: iso(e.event_at),
      atSite: e.is_at_site,
      hasPosition: e.latitude != null && e.longitude != null,
    })),
    ...state,
    minPauseMinutes: 15,
    site: site ? { id: site.id, title: site.title, place: [site.address, site.city].filter(Boolean).join(", ") || null } : null,
    month,
    farewell: state.dayClosed ? await farewell(supabase, userId) : "",
  };
}

export const Route = createFileRoute("/api/public/worker-day")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getWorkerDay",
        output: WorkerDay,
        handler: async ({ supabase, userId }) => {
          await requireOperaio(supabase, userId);
          return buildDay(supabase, userId);
        },
      }),
      apiPost({
        name: "recordTimeEntry",
        input: z.object({
          eventType: EventType,
          // Posizione letta solo nel momento della timbratura; assente se il GPS non è disponibile.
          latitude: z.number().min(-90).max(90).optional(),
          longitude: z.number().min(-180).max(180).optional(),
          accuracyM: z.number().min(0).optional(),
        }),
        output: WorkerDay,
        handler: async ({ input, supabase, userId }) => {
          await requireOperaio(supabase, userId);
          const { todayEntries, site } = await loadDay(supabase, userId);
          if (!isExpectedEvent(todayEntries, input.eventType)) throw apiError(409, "TAPPA_NON_ATTESA");

          const lat = input.latitude ?? null;
          const lng = input.longitude ?? null;
          let used: { id: string; latitude: number | null; longitude: number | null } | null = SITE_EVENTS.includes(input.eventType) ? site : null;
          // Nessun cantiere assegnato: riconosce il cantiere attivo più vicino alla posizione.
          if (!used && lat != null && lng != null && SITE_EVENTS.includes(input.eventType)) {
            const { data: sites } = await supabase
              .from("construction_sites")
              .select("id, latitude, longitude")
              .in("status", ["pianificato", "in_corso"])
              .not("latitude", "is", null)
              .not("longitude", "is", null);
            let best: { id: string; latitude: number; longitude: number; d: number } | null = null;
            for (const s of sites || []) {
              if (s.latitude == null || s.longitude == null) continue;
              const d = haversineMeters(lat, lng, Number(s.latitude), Number(s.longitude));
              if (d <= SITE_RADIUS_M * 1.5 && (!best || d < best.d)) best = { id: s.id, latitude: Number(s.latitude), longitude: Number(s.longitude), d };
            }
            used = best;
          }
          let distance: number | null = null;
          let atSite: boolean | null = null;
          if (used && used.latitude != null && used.longitude != null && lat != null && lng != null) {
            distance = haversineMeters(lat, lng, Number(used.latitude), Number(used.longitude));
            atSite = distance <= SITE_RADIUS_M;
          }
          const { data: worker } = await supabase.from("workers").select("id").eq("user_id", userId).maybeSingle();
          const { error } = await supabase.from("worker_time_entries").insert({
            user_id: userId,
            worker_id: worker?.id ?? null,
            event_type: input.eventType,
            latitude: lat,
            longitude: lng,
            accuracy_m: input.accuracyM ?? null,
            site_id: used?.id ?? null,
            distance_from_site_m: distance,
            is_at_site: atSite,
          });
          if (error) {
            if (isPauseTooShortError(error.message)) throw apiError(409, "PAUSA_MINIMA");
            throw error;
          }
          return buildDay(supabase, userId);
        },
      }),
    ),
  },
});
