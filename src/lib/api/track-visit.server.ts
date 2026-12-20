// Server-only logic for /api/track-visit (moved from the former backend function of the same name).
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

// Public endpoint: records one page view of the public site. The visitor IP is
// used only to look up an approximate location and is never stored.
const Body = z.object({
  session_id: z.string().min(6).max(64),
  path: z.string().min(1).max(300),
  referrer: z.string().max(500).optional().nullable(),
  device: z.enum(["mobile", "tablet", "desktop"]).optional(),
  lang: z.string().max(10).optional(),
});

const geoCache = new Map<string, any>();

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  let parsed;
  try { parsed = Body.safeParse(await req.json()); } catch { parsed = { success: false } as any; }
  if (!parsed.success) return new Response(JSON.stringify({ error: "invalid" }), { status: 400, headers: corsHeaders });
  const b = parsed.data;
  if (b.path.startsWith("/admin") || b.path.startsWith("/cantieri-app")) return new Response("{}", { headers: corsHeaders });
  const ua = req.headers.get("user-agent") ?? "";
  if (/bot|crawl|spider|slurp|headless|lighthouse/i.test(ua)) return new Response("{}", { headers: corsHeaders });

  let referrer_host: string | null = null;
  try { if (b.referrer) { const h = new URL(b.referrer).hostname.replace(/^www\./, ""); if (!h.endsWith("kalea.space")) referrer_host = h; } } catch { /* ignore */ }

  const ip = (req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "").split(",")[0]!.trim();
  let geo: any = null;
  if (ip) {
    geo = geoCache.get(ip);
    if (!geo) {
      try {
        const r = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country,country_code,city,latitude,longitude`);
        const j = await r.json();
        if (j?.success) { geo = j; if (geoCache.size > 2000) geoCache.clear(); geoCache.set(ip, j); }
      } catch (e) { console.error("geo failed", e); }
    }
  }

  const sb = createClient(process.env['SUPABASE_URL']!, process.env['SUPABASE_SERVICE_ROLE_KEY']!);
  const { error } = await sb.from("site_visits").insert({
    session_id: b.session_id, path: b.path, referrer_host, device: b.device ?? null, lang: b.lang ?? null,
    country: geo?.country ?? null, country_code: geo?.country_code ?? null, city: geo?.city ?? null,
    lat: geo?.latitude ?? null, lng: geo?.longitude ?? null,
  });
  if (error) console.error(error);
  return new Response("{}", { headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
