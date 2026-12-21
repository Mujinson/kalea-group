import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { iso, phoneDisplayName, requireOperaio } from "@/lib/phoneRole.server";

const Message = z.object({ id: z.uuid(), mine: z.boolean(), author: z.string().nullable(), text: z.string(), at: z.iso.datetime({ offset: true }) });
const COLUMNS = "id, user_id, user_name, message, created_at";

// Chat del cantiere tra squadra e direzione.
export const Route = createFileRoute("/api/public/worker-sites/$id/chat")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listSiteChat",
        input: z.object({ id: z.uuid() }),
        output: z.object({ messages: z.array(Message) }),
        handler: async ({ input, supabase, userId }) => {
          await requireOperaio(supabase, userId);
          // Gli ultimi 200, mostrati dal più vecchio al più recente.
          const { data, error } = await supabase.from("site_chat_messages").select(COLUMNS).eq("site_id", input.id).order("created_at", { ascending: false }).order("id").limit(200);
          if (error) throw error;
          return {
            messages: (data || []).reverse().map((m) => ({ id: m.id, mine: m.user_id === userId, author: m.user_name?.trim() || null, text: m.message, at: iso(m.created_at) })),
          };
        },
      }),
      apiPost({
        name: "sendSiteMessage",
        input: z.object({ id: z.uuid(), text: z.string().trim().min(1).max(2000) }),
        output: Message,
        handler: async ({ input, supabase, userId }) => {
          await requireOperaio(supabase, userId);
          const { name } = await phoneDisplayName(supabase, userId);
          const { data, error } = await supabase
            .from("site_chat_messages")
            .insert({ site_id: input.id, user_id: userId, user_name: name || "Operaio", message: input.text })
            .select(COLUMNS)
            .single();
          if (error) throw error;
          return { id: data.id, mine: true, author: data.user_name, text: data.message, at: iso(data.created_at) };
        },
      }),
    ),
  },
});
