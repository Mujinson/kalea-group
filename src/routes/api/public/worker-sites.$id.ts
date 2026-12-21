import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { fetchAllRows } from "@/lib/fetchAllRows";
import { romeDateKey } from "@/lib/phoneDay";
import { requireOperaio } from "@/lib/phoneRole.server";
import { resolveSiteDates } from "@/lib/planner";
import { resolveSitePhase, sitePhaseLabel } from "@/lib/sitePhases";
import { siteStatusLabel } from "@/lib/siteStatus";
import { summarizeDay, type TimeEntry } from "@/lib/timbrature";

const Row = z.object({ label: z.string(), value: z.string() });

const SiteDetail = z.object({
  id: z.uuid(),
  title: z.string(),
  client: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  place: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  priority: z.string().nullable(),
  statusLabel: z.string(),
  phase: z.string(),
  start: z.string().nullable(),
  end: z.string().nullable(),
  // Giorni alla fine prevista; negativo = in ritardo.
  daysLeft: z.number().nullable(),
  workerNotes: z.string().nullable(),
  // Schede informative già pronte da leggere: Pavimento, Caratteristiche cantiere.
  info: z.array(z.object({ title: z.string(), rows: z.array(Row) })),
  accessories: z.array(z.object({ id: z.uuid(), name: z.string(), quantity: z.string().nullable() })),
  attachments: z.array(z.object({ id: z.uuid(), name: z.string(), category: z.string().nullable(), url: z.string() })),
  equipment: z.array(z.object({ id: z.uuid(), label: z.string(), detail: z.string().nullable() })),
  checklist: z.array(z.object({ id: z.uuid(), label: z.string(), done: z.boolean() })),
  // Ore fatte in questo cantiere, dalle timbrature della giornata.
  hours: z.object({
    totalMinutes: z.number(),
    todayMinutes: z.number(),
    estimatedHours: z.number().nullable(),
    days: z.array(z.object({ date: z.string(), minutes: z.number() })),
  }),
});

const ENTRY_COLUMNS = "id, user_id, event_type, event_at, event_date, latitude, longitude, accuracy_m, site_id, distance_from_site_m, is_at_site, notes";
const yn = (v: boolean | null | undefined) => (v == null ? null : v ? "Sì" : "No");
const text = (v: unknown) => (v == null || v === "" ? null : String(v));

function rows(pairs: [string, string | null][]) {
  return pairs.filter((p): p is [string, string] => p[1] != null).map(([label, value]) => ({ label, value }));
}

// Scheda completa di un cantiere assegnato: contatti, informazioni, attrezzi, checklist e ore.
export const Route = createFileRoute("/api/public/worker-sites/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getWorkerSite",
        input: z.object({ id: z.uuid() }),
        output: SiteDetail,
        handler: async ({ input, supabase, userId }) => {
          await requireOperaio(supabase, userId);
          const { data: s, error } = await supabase.from("construction_sites").select("*").eq("id", input.id).maybeSingle();
          if (error) throw error;
          if (!s) throw apiError(404, "Cantiere non trovato");

          const [acc, att, eq, chk, siteEntries] = await Promise.all([
            supabase.from("site_accessories").select("id, type, product_name, quantity, unit, notes").eq("site_id", s.id).order("created_at"),
            supabase.from("site_attachments").select("id, file_name, file_url, category, storage_bucket, storage_path, archived_at").eq("site_id", s.id).is("archived_at", null).order("created_at"),
            supabase.from("site_equipment").select("id, type, notes, quantity_needed").eq("site_id", s.id).order("created_at"),
            supabase.from("site_checklist_items").select("id, label, completed_at, sort_order").eq("site_id", s.id).order("sort_order").order("id"),
            supabase.from("worker_time_entries").select("event_date").eq("user_id", userId).eq("site_id", s.id).order("event_date", { ascending: false }).limit(1000),
          ]);
          for (const r of [acc, att, eq, chk, siteEntries]) if (r.error) throw r.error;

          // Allegati privati (es. schede dal preventivo): collegamento temporaneo, valido un'ora.
          const attachments = await Promise.all(
            (att.data || []).map(async (a) => {
              let url = a.file_url;
              if (a.storage_bucket && a.storage_path) {
                const { data } = await supabase.storage.from(a.storage_bucket).createSignedUrl(a.storage_path, 3600);
                if (data?.signedUrl) url = data.signedUrl;
              }
              return { id: a.id, name: a.file_name || "Allegato", category: a.category?.trim() || null, url };
            }),
          );

          const today = romeDateKey();
          const dates = [...new Set((siteEntries.data || []).map((e) => e.event_date))].slice(0, 60);
          const days: { date: string; minutes: number }[] = [];
          if (dates.length > 0) {
            const all = await fetchAllRows<TimeEntry>(
              supabase.from("worker_time_entries").select(ENTRY_COLUMNS).eq("user_id", userId).in("event_date", dates).order("event_at", { ascending: true }).order("id"),
            );
            const byDay = new Map<string, TimeEntry[]>();
            for (const e of all) byDay.set(e.event_date, [...(byDay.get(e.event_date) || []), e]);
            for (const date of dates) days.push({ date, minutes: summarizeDay(byDay.get(date) || []).siteMinutes });
          }

          const { start, end } = resolveSiteDates(s);
          const daysLeft = end ? Math.round((new Date(`${end}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86_400_000) : null;
          const info = [
            {
              title: "Pavimento",
              rows: rows([
                ["Tipologia", text(s.floor_type)],
                ["Marca", text(s.floor_brand)],
                ["Modello", text(s.floor_model ?? s.product_model)],
                ["Colore", text(s.floor_color)],
                ["Spessore", text(s.floor_thickness)],
                ["Metri quadri da posare", text(s.floor_sqm)],
                ["Lotto", text(s.floor_lot)],
                ["Note tecniche", text(s.floor_tech_notes)],
              ]),
            },
            {
              title: "Caratteristiche cantiere",
              rows: rows([
                ["Piano", text(s.building_floor)],
                ["Ascensore", yn(s.has_elevator)],
                ["Accesso", text(s.access_difficulty)],
                ["Parcheggio", yn(s.parking_available)],
                ["Distanza parcheggio", s.parking_distance_m ? `${s.parking_distance_m} m` : null],
                ["ZTL", yn(s.ztl_zone)],
                ["Permessi", yn(s.permits_required)],
                ["Corrente", yn(s.electricity_available)],
                ["Acqua", yn(s.water_available)],
                ["Abitato", yn(s.inhabited)],
                ["Tipo intervento", text(s.construction_type)],
                ["Note", text(s.logistics_notes)],
              ]),
            },
          ].filter((b) => b.rows.length > 0);

          return {
            id: s.id,
            title: s.title,
            client: [s.contact_name, s.contact_surname].filter(Boolean).join(" ").trim() || null,
            phone: s.contact_phone?.trim() || null,
            email: s.contact_email?.trim() || null,
            place: [s.address, s.city].filter(Boolean).join(", ") || null,
            latitude: s.latitude != null ? Number(s.latitude) : null,
            longitude: s.longitude != null ? Number(s.longitude) : null,
            priority: s.priority?.trim() || null,
            statusLabel: siteStatusLabel(s.status),
            phase: sitePhaseLabel(resolveSitePhase(s.phase, s.status)),
            start,
            end,
            daysLeft,
            workerNotes: s.worker_notes?.trim() || null,
            info,
            accessories: (acc.data || []).map((a) => ({
              id: a.id,
              name: [a.product_name || a.type, a.notes].filter(Boolean).join(", "),
              quantity: a.quantity != null ? `${Number(a.quantity)}${a.unit ? ` ${a.unit}` : ""}` : null,
            })),
            attachments,
            equipment: (eq.data || []).map((e) => ({ id: e.id, label: e.type, detail: [e.quantity_needed != null ? `Quantità ${Number(e.quantity_needed)}` : null, e.notes].filter(Boolean).join(", ") || null })),
            checklist: (chk.data || []).map((c) => ({ id: c.id, label: c.label, done: c.completed_at != null })),
            hours: {
              totalMinutes: days.reduce((sum, d) => sum + d.minutes, 0),
              todayMinutes: days.find((d) => d.date === today)?.minutes ?? 0,
              estimatedHours: s.estimated_hours != null ? Number(s.estimated_hours) : null,
              days,
            },
          };
        },
      }),
    ),
  },
});
