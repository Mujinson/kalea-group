import { defineTool } from "@lovable.dev/mcp-js";
import { sb } from "../sb";
import { z } from "zod";

export default defineTool({
  name: "list_customers",
  title: "List customers",
  description: "List Kalēa customers. Optional filters: status, search (matches company_name / first_name / last_name / email), limit (default 25, max 100).",
  inputSchema: {
    status: z.string().optional(),
    search: z.string().optional(),
    limit: z.number().int().min(1).max(100).optional(),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ status, search, limit }, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    let q = sb(ctx).from("customers")
      .select("id, company_name, first_name, last_name, email, phone, city, province, status, created_at")
      .order("created_at", { ascending: false })
      .limit(limit ?? 25);
    if (status) q = q.eq("status", status);
    if (search) q = q.or(`company_name.ilike.%${search}%,first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%`);
    const { data, error } = await q;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    // Numeri dalla fonte unica (somma dei cantieri, venduto netto); i valori salvati sul cliente non si usano.
    const ids = (data ?? []).map((c: any) => c.id);
    const { data: fin } = ids.length ? await (sb(ctx) as any).from("customer_financials").select("customer_id, sold_net, sold_vat, invoiced_total, collected_total, to_collect").in("customer_id", ids) : { data: [] };
    const byId = new Map((fin ?? []).map((r: any) => [r.customer_id, r]));
    const enriched = (data ?? []).map((c: any) => ({ ...c, financials: byId.get(c.id) ?? null }));
    return {
      content: [{ type: "text", text: `${data?.length ?? 0} customers\n\n${JSON.stringify(enriched, null, 2)}` }],
      structuredContent: { customers: enriched },
    };
  },
});
