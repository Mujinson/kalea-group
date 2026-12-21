import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { iso } from "@/lib/phoneRole.server";

// Avvisi per chi è entrato (assegnazioni, risposte alle ferie, novità sui lead).
export const Route = createFileRoute("/api/public/notifications")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listNotifications",
        output: z.object({
          unread: z.number(),
          items: z.array(z.object({ id: z.uuid(), title: z.string(), body: z.string().nullable(), read: z.boolean(), createdAt: z.iso.datetime({ offset: true }) })),
        }),
        handler: async ({ supabase, userId }) => {
          const [list, count] = await Promise.all([
            supabase.from("notifications").select("id, title, body, read_at, created_at").eq("user_id", userId).order("created_at", { ascending: false }).order("id").limit(50),
            supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", userId).is("read_at", null),
          ]);
          if (list.error) throw list.error;
          if (count.error) throw count.error;
          return {
            unread: count.count ?? 0,
            items: (list.data || []).map((n) => ({ id: n.id, title: n.title, body: n.body?.trim() || null, read: n.read_at != null, createdAt: iso(n.created_at) })),
          };
        },
      }),
      apiPost({
        name: "markNotificationsRead",
        output: z.object({ ok: z.boolean() }),
        handler: async ({ supabase, userId }) => {
          const { error } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", userId).is("read_at", null);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
