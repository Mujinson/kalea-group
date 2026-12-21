import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { iso, requireOperaio } from "@/lib/phoneRole.server";

// Le commissioni di chi è entrato: da liquidare e già liquidate.
export const Route = createFileRoute("/api/public/commissions")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMyCommissions",
        output: z.object({
          pending: z.number(),
          paid: z.number(),
          items: z.array(
            z.object({
              id: z.uuid(),
              customer: z.string(),
              base: z.number(),
              percentage: z.number(),
              amount: z.number(),
              state: z.enum(["da_liquidare", "liquidata", "altro"]),
              stateLabel: z.string(),
              paidAt: z.string().nullable(),
              createdAt: z.iso.datetime({ offset: true }),
            }),
          ),
        }),
        handler: async ({ supabase, userId }) => {
          await requireOperaio(supabase, userId);
          const { data, error } = await supabase
            .from("commissions")
            .select("id, customer_name, base_amount, percentage, amount, status, paid_at, created_at")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .order("id")
            .limit(200);
          if (error) throw error;
          const items = (data || []).map((c) => {
            const k = (c.status || "").toLowerCase();
            const state = k.includes("da_liquidare") ? ("da_liquidare" as const) : k === "liquidata" ? ("liquidata" as const) : ("altro" as const);
            return {
              id: c.id,
              customer: c.customer_name?.trim() || "Cliente",
              base: Number(c.base_amount || 0),
              percentage: Number(c.percentage || 0),
              amount: Number(c.amount || 0),
              state,
              stateLabel: state === "da_liquidare" ? "Da liquidare" : state === "liquidata" ? "Liquidata" : c.status || "In attesa",
              paidAt: c.paid_at,
              createdAt: iso(c.created_at),
            };
          });
          const sum = (state: string) => items.filter((i) => i.state === state).reduce((s, i) => s + i.amount, 0);
          return { pending: sum("da_liquidare"), paid: sum("liquidata"), items };
        },
      }),
    ),
  },
});
