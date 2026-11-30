import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { Resend } from "https://esm.sh/resend@2.0.0";

interface ContactEmailRequest {
  name: string;
  surname: string;
  email: string;
  phone?: string;
  userType?: string;
  interests?: string[];
  message: string;
  language?: string;
  skipLeadSave?: boolean;
  honeypot?: string; // Hidden field for bot detection
}

const MAX_FILES = 5;
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

function safeFileName(name: string): string {
  return (name || "allegato")
    .replace(/[^\w.\-() ]+/g, "_")
    .replace(/\s+/g, "_")
    .slice(0, 120);
}

// Simple in-memory rate limiting (resets on function cold start)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_MAX = 5; // Max 5 requests per window
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour window

function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  
  if (!record || now > record.resetTime) {
    // Reset or create new record
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1 };
  }
  
  if (record.count >= RATE_LIMIT_MAX) {
    return { allowed: false, remaining: 0 };
  }
  
  record.count++;
  return { allowed: true, remaining: RATE_LIMIT_MAX - record.count };
}

// HTML escape function to prevent XSS in email templates
function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Sanitize and validate input
function sanitizeInput(input: string | undefined, maxLength: number = 1000): string {
  if (!input) return "";
  // Trim and limit length
  const trimmed = input.trim().slice(0, maxLength);
  // Escape HTML
  return escapeHtml(trimmed);
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get client IP for rate limiting
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
                     req.headers.get("x-real-ip") || 
                     "unknown";
    
    // Check rate limit
    const rateLimit = checkRateLimit(clientIp);
    if (!rateLimit.allowed) {
      console.warn(`Rate limit exceeded for IP: ${clientIp}`);
      return new Response(
        JSON.stringify({ error: "Too many requests. Please try again later." }),
        {
          status: 429,
          headers: { 
            "Content-Type": "application/json", 
            "X-RateLimit-Remaining": "0",
            "Retry-After": "3600",
            ...corsHeaders 
          },
        }
      );
    }

    const contentType = req.headers.get("content-type") || "";
    let rawData: ContactEmailRequest;
    const uploadedFiles: { name: string; type: string; bytes: Uint8Array }[] = [];

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      let interestsParsed: string[] = [];
      const rawInterests = form.get("interests");
      if (typeof rawInterests === "string" && rawInterests.trim()) {
        try {
          const parsed = JSON.parse(rawInterests);
          if (Array.isArray(parsed)) interestsParsed = parsed.map(String);
        } catch {
          interestsParsed = rawInterests.split(",").map((s) => s.trim()).filter(Boolean);
        }
      }
      rawData = {
        name: String(form.get("name") || ""),
        surname: String(form.get("surname") || ""),
        email: String(form.get("email") || ""),
        phone: String(form.get("phone") || ""),
        userType: String(form.get("userType") || ""),
        interests: interestsParsed,
        message: String(form.get("message") || ""),
        language: String(form.get("language") || "it"),
        skipLeadSave: form.get("skipLeadSave") === "true",
        honeypot: String(form.get("honeypot") || ""),
      };
      const files = form.getAll("files");
      for (const entry of files.slice(0, MAX_FILES)) {
        if (entry instanceof File && entry.size > 0) {
          if (entry.size > MAX_FILE_BYTES) {
            return new Response(
              JSON.stringify({ error: `File "${entry.name}" troppo grande (max 10 MB)` }),
              { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
            );
          }
          const mime = entry.type || "application/octet-stream";
          if (!ALLOWED_MIME.has(mime)) {
            return new Response(
              JSON.stringify({ error: `Formato non supportato per "${entry.name}". Usa PDF o immagini.` }),
              { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
            );
          }
          uploadedFiles.push({
            name: safeFileName(entry.name),
            type: mime,
            bytes: new Uint8Array(await entry.arrayBuffer()),
          });
        }
      }
    } else {
      rawData = await req.json();
    }

    // Honeypot check - if filled, it's likely a bot
    if (rawData.honeypot && rawData.honeypot.trim() !== "") {
      console.warn(`Honeypot triggered from IP: ${clientIp}`);
      // Return success to not reveal detection to bots
      return new Response(
        JSON.stringify({ success: true, message: "Form submitted" }),
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Sanitize all user inputs
    const name = sanitizeInput(rawData.name, 100);
    const surname = sanitizeInput(rawData.surname, 100);
    const email = sanitizeInput(rawData.email, 255);
    const phone = sanitizeInput(rawData.phone, 50);
    const userType = sanitizeInput(rawData.userType, 100);
    const message = sanitizeInput(rawData.message, 5000);
    
    // Validate required fields
    if (!name || !email || !message) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(rawData.email)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }
    
    // Sanitize interests array
    const interests = rawData.interests?.map(i => sanitizeInput(i, 100)) || [];

    console.log(`Contact form submission from IP ${clientIp}:`, { name, surname, email: rawData.email, userType });

    // Format interests list
    const interestsList = interests.length > 0 
      ? interests.join(", ") 
      : "Nessuno specificato";

    // Save lead + initial message + attachments in CRM
    let savedLeadId: string | null = null;
    const savedAttachmentNames: string[] = [];
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!rawData.skipLeadSave && supabaseUrl && supabaseServiceKey) {
      try {
        const sb = createClient(supabaseUrl, supabaseServiceKey);
        const cleanEmail = rawData.email.trim().toLowerCase().slice(0, 255);
        const firstName = rawData.name.trim().slice(0, 100);
        const lastName = (rawData.surname || "").trim().slice(0, 100);
        const fullName = `${firstName} ${lastName}`.trim();
        const cleanPhone = (rawData.phone || "").trim().slice(0, 50) || null;
        const cleanUserType = (rawData.userType || "").trim().slice(0, 100) || null;
        const cleanMessage = rawData.message.trim().slice(0, 5000);
        const cleanLang = (rawData.language || "it").trim().slice(0, 10);
        const nowIso = new Date().toISOString();

        const { data: existing } = await sb
          .from("leads")
          .select("id")
          .ilike("email", cleanEmail)
          .is("deleted_at", null)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (existing?.id) {
          savedLeadId = existing.id;
          await sb
            .from("leads")
            .update({ last_interaction_at: nowIso })
            .eq("id", savedLeadId);
        } else {
          const { data: inserted, error: insErr } = await sb
            .from("leads")
            .insert({
              name: fullName,
              first_name: firstName,
              last_name: lastName || null,
              email: cleanEmail,
              phone: cleanPhone,
              contact_type: cleanUserType === "privato" ? "privato" : "azienda",
              profession: cleanUserType && cleanUserType !== "privato" ? cleanUserType : null,
              source: "contatti",
              status: "nuovo",
              pipeline_stage: "nuovo",
              language: cleanLang,
              project_type: interests.length > 0 ? interests.join(", ") : null,
              message: cleanMessage,
              ip_address: clientIp !== "unknown" ? clientIp : null,
              last_interaction_at: nowIso,
            })
            .select("id")
            .single();
          if (insErr) {
            console.error("Failed to insert contact lead:", insErr.message);
          } else {
            savedLeadId = inserted?.id ?? null;
          }
        }

        if (savedLeadId) {
          for (const f of uploadedFiles) {
            const storagePath = `${savedLeadId}/${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${f.name}`;
            const { error: upErr } = await sb.storage
              .from("lead-attachments")
              .upload(storagePath, f.bytes, { contentType: f.type });
            if (upErr) {
              console.error("Lead attachment upload failed:", upErr.message);
              continue;
            }
            const { error: attErr } = await sb.from("lead_attachments").insert({
              lead_id: savedLeadId,
              file_name: f.name,
              file_path: storagePath,
              file_size: f.bytes.length,
              mime_type: f.type,
            });
            if (!attErr) savedAttachmentNames.push(f.name);
          }

          const activityDesc = savedAttachmentNames.length
            ? `${cleanMessage}\n\nAllegati: ${savedAttachmentNames.join(", ")}`
            : cleanMessage;
          await sb.from("lead_activities").insert({
            lead_id: savedLeadId,
            type: "email",
            title: "Richiesta dal modulo Contatti",
            description: activityDesc,
            metadata: {
              direction: "inbound",
              channel: "contact_form",
              interests,
              attachments: savedAttachmentNames,
              language: cleanLang,
            },
            occurred_at: nowIso,
          });
        }
      } catch (dbErr) {
        console.error("CRM save error:", dbErr);
      }
    }

    // Avviso Telegram (sempre, anche senza servizio email)
    const tgToken = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
    const tgChat = Deno.env.get("TELEGRAM_NOTIFY_CHAT_ID") || "";
    let telegramOk = false;
    if (tgToken && tgChat) {
      const attLine = savedAttachmentNames.length
        ? `\n📎 Allegati (${savedAttachmentNames.length}): ${savedAttachmentNames.join(", ")}`
        : "";
      const crmLine = savedLeadId ? "\n✅ Salvato nel CRM (Lead)" : "";
      const text = `📩 ${userType || "Contatto sito"}\n${name} ${surname}\n${rawData.email}${phone ? "\n" + phone : ""}\nInteressi: ${interestsList}${attLine}${crmLine}\n\n${rawData.message.slice(0, 2800)}`;
      const r = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: tgChat, text }),
      }).catch(() => null);
      telegramOk = !!r?.ok;
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      return new Response(
        JSON.stringify(
          savedLeadId || telegramOk
            ? { success: true, leadId: savedLeadId, attachments: savedAttachmentNames.length, channel: telegramOk ? "crm+telegram" : "crm" }
            : { error: "Email service not configured" }
        ),
        {
          status: savedLeadId || telegramOk ? 200 : 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }
    const resend = new Resend(resendApiKey);

    // Send email to Kalea
    const emailToKalea = await resend.emails.send({
      from: "Kalea Website <noreply@kalea.space>",
      to: ["info@kalea.space"],
      subject: `Nuova richiesta da ${name} ${surname}`,
      html: `
        <h2>Nuova richiesta di contatto</h2>
        <p><strong>Nome:</strong> ${name} ${surname}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Telefono:</strong> ${phone || "Non specificato"}</p>
        <p><strong>Tipo utente:</strong> ${userType || "Non specificato"}</p>
        <p><strong>Interessi:</strong> ${interestsList}</p>
        <h3>Messaggio:</h3>
        <p>${message.replace(/\n/g, "<br>")}</p>
        <hr>
        <p style="color: #666; font-size: 12px;">IP: ${clientIp}</p>
      `,
    });

    console.log("Email to Kalea sent:", emailToKalea);

    // Send confirmation email to user
    const emailToUser = await resend.emails.send({
      from: "Kalea <noreply@kalea.space>",
      to: [rawData.email], // Use original email for delivery
      subject: "Abbiamo ricevuto la tua richiesta - Kalea",
      html: `
        <h2>Grazie per averci contattato, ${name}!</h2>
        <p>Abbiamo ricevuto la tua richiesta e ti risponderemo il prima possibile.</p>
        <p>Nel frattempo, puoi visitare il nostro sito per scoprire di più sui nostri prodotti.</p>
        <br>
        <p>Cordiali saluti,<br>Il Team Kalea</p>
      `,
    });

    console.log("Confirmation email to user sent:", emailToUser);

    return new Response(
      JSON.stringify({ success: true, message: "Emails sent successfully" }),
      {
        status: 200,
        headers: { 
          "Content-Type": "application/json", 
          "X-RateLimit-Remaining": rateLimit.remaining.toString(),
          ...corsHeaders 
        },
      }
    );
  } catch (error: any) {
    console.error("Error in send-contact-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
