import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { LEAD_COLUMNS, MyLead, toMyLead, type LeadRow } from "@/lib/api-schemas/myLead";
import { isIbrido, requireOperaio } from "@/lib/phoneRole.server";

// I lead seguiti da chi è entrato (assegnati a lui o creati da lui), come in "I miei Lead" del CRM.
export const Route = createFileRoute("/api/public/my-leads")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMyLeads",
        output: z.object({ leads: z.array(MyLead) }),
        handler: async ({ supabase, userId }) => {
          await requireOperaio(supabase, userId);
          const { data: sp } = await supabase.from("salespeople").select("id").eq("user_id", userId).maybeSingle();
          const mine = [`assigned_user_id.eq.${userId}`, `created_by_user_id.eq.${userId}`];
          if (sp?.id) mine.push(`assigned_salesperson_id.eq.${sp.id}`);
          const { data, error } = await supabase
            .from("leads")
            .select(LEAD_COLUMNS)
            .is("archived_at", null)
            .is("deleted_at", null)
            .or(mine.join(","))
            .order("created_at", { ascending: false })
            .order("id")
            .limit(200);
          if (error) throw error;
          return { leads: ((data || []) as LeadRow[]).map(toMyLead) };
        },
      }),
      apiPost({
        name: "createMyLead",
        input: z.object({
          name: z.string().trim().min(1).max(120),
          phone: z.string().trim().min(3).max(40),
          email: z.string().trim().max(160).optional(),
          city: z.string().trim().max(120).optional(),
          projectType: z.string().trim().max(160).optional(),
          notes: z.string().trim().max(2000).optional(),
        }),
        output: MyLead,
        handler: async ({ input, supabase, userId }) => {
          if (!(await isIbrido(supabase, userId))) throw apiError(403, "Riservato ai profili commerciali");
          const { data: sp } = await supabase.from("salespeople").select("id").eq("user_id", userId).maybeSingle();
          const { data, error } = await supabase
            .from("leads")
            .insert({
              name: input.name,
              phone: input.phone,
              email: input.email || null,
              city: input.city || null,
              project_type: input.projectType || null,
              notes: input.notes || null,
              source: "mobile_app",
              status: "nuovo",
              pipeline_stage: "cold",
              assigned_user_id: userId,
              assigned_salesperson_id: sp?.id ?? null,
              created_by_user_id: userId,
            })
            .select(LEAD_COLUMNS)
            .single();
          if (error) throw error;
          return toMyLead(data as LeadRow);
        },
      }),
    ),
  },
});
