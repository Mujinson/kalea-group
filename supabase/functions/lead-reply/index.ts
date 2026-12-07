import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import nodemailer from "npm:nodemailer@6.9.14";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const ACCOUNTS: Record<string, string | undefined> = {
  "info@kalea.space": Deno.env.get("HOSTINGER_INFO_PASSWORD"),
  "gabriel@kalea.space": Deno.env.get("HOSTINGER_GABRIEL_PASSWORD"),
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Metodo non consentito" }, 405);
  }

  try {
    const sbUrl = Deno.env.get("SUPABASE_URL");
    const sbKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!sbUrl || !sbKey) return json({ error: "Configurazione mancante" }, 500);

    const sb = createClient(sbUrl, sbKey);
    const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) return json({ error: "Non autorizzato" }, 401);

    const { data: authData, error: authErr } = await sb.auth.getUser(token);
    if (authErr || !authData?.user) return json({ error: "Non autorizzato" }, 401);
    const userId = authData.user.id;

    const [{ data: isAdmin }, { data: isComm }, { data: isIbrido }] = await Promise.all([
      sb.rpc("has_role", { _user_id: userId, _role: "admin" }),
      sb.rpc("has_role", { _user_id: userId, _role: "commerciale" }),
      sb.rpc("has_role", { _user_id: userId, _role: "ibrido" }),
    ]);
    if (!isAdmin && !isComm && !isIbrido) {
      return json({ error: "Permessi insufficienti" }, 403);
    }

    const body = await req.json().catch(() => null);
    const leadId = typeof body?.leadId === "string" ? body.leadId.trim() : "";
    const subject = typeof body?.subject === "string" ? body.subject.trim().slice(0, 200) : "";
    const message = typeof body?.message === "string" ? body.message.trim().slice(0, 8000) : "";
    const fromAccount =
      typeof body?.fromAccount === "string" && body.fromAccount in ACCOUNTS
        ? body.fromAccount
        : "info@kalea.space";

    if (!leadId || !subject || !message) {
      return json({ error: "Compila oggetto e messaggio" }, 400);
    }

    const { data: lead, error: leadErr } = await sb
      .from("leads")
      .select("id, name, email, assigned_user_id, created_by_user_id")
      .eq("id", leadId)
      .maybeSingle();

    if (leadErr || !lead) return json({ error: "Lead non trovato" }, 404);
    if (!isAdmin && lead.assigned_user_id !== userId && lead.created_by_user_id !== userId) {
      return json({ error: "Non hai accesso a questo lead" }, 403);
    }

    const toEmail = (lead.email || "").trim();
    if (!toEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
      return json({ error: "Il lead non ha un indirizzo email valido" }, 400);
    }

    const pass = ACCOUNTS[fromAccount];
    if (!pass) {
      return json({ error: `Casella ${fromAccount} non configurata` }, 500);
    }

    const senderName =
      fromAccount === "gabriel@kalea.space"
        ? "Gabriel Vladu – Kalēa Group"
        : "Kalēa – Surface Systems®";

    const transporter = nodemailer.createTransport({
      host: "smtp.hostinger.com",
      port: 465,
      secure: true,
      auth: { user: fromAccount, pass },
    });

    await transporter.sendMail({
      from: `${senderName} <${fromAccount}>`,
      to: toEmail,
      replyTo: fromAccount,
      subject,
      text: message,
    });

    const nowIso = new Date().toISOString();
    await sb.from("lead_activities").insert({
      lead_id: lead.id,
      user_id: userId,
      type: "email",
      title: `Risposta email: ${subject}`,
      description: message,
      metadata: {
        direction: "outbound",
        from: fromAccount,
        to: toEmail,
        subject,
      },
      occurred_at: nowIso,
    });

    await sb.from("leads").update({ last_interaction_at: nowIso }).eq("id", lead.id);

    return json({ success: true, sentTo: toEmail, from: fromAccount });
  } catch (err: any) {
    console.error("lead-reply error:", err);
    return json({ error: err?.message || "Errore durante l'invio dell'email" }, 500);
  }
});