import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@4";
import { streamChatCompletion, GatewayError } from "npm:@lovable.dev/ai-gateway@0.3.6";
import type {} from "../_shared/ai-gateway/models.d.ts";
import { salesPrompt, validateContact, telegramContact } from "./sales.ts";

const Body = z.object({
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(12000) })).min(1),
  session_id: z.string().uuid(),
  conversation_id: z.string().uuid().nullish(),
  language: z.enum(['it', 'en', 'de', 'fr']).default('it'),
  page: z.string().max(500).default('/it'),
});

const replies = {
  it: { saved: 'Grazie! Ho trasmesso la tua richiesta al team Kalēa® per ricontattarti e valutare il sopralluogo.', pending: 'Grazie! La richiesta è salvata per il team Kalēa®; la notifica immediata non è riuscita, ma il contatto resta nel CRM.', missing: 'Per trasmettere la richiesta mi servono nome, telefono e il tuo consenso al ricontatto: posso raccoglierli?', error: 'Non sono riuscito a completare la richiesta. Puoi riprovare oppure scriverci dalla [pagina Contatti](/it/contatti).' },
  en: { saved: 'Thank you! I have sent your request to the Kalēa® team to contact you and discuss a site visit.', pending: 'Thank you! Your request is saved for the Kalēa® team; the instant notification failed, but your contact remains in the CRM.', missing: 'To send your request I need your name, phone number and permission to contact you: may I collect them?', error: 'I could not complete your request. Please try again or use our [Contact page](/en/contatti).' },
  de: { saved: 'Vielen Dank! Ich habe Ihre Anfrage an das Kalēa®-Team weitergeleitet, damit es Sie kontaktiert und einen Ortstermin bespricht.', pending: 'Vielen Dank! Ihre Anfrage ist für das Kalēa®-Team gespeichert; die Sofortbenachrichtigung ist fehlgeschlagen, Ihr Kontakt bleibt im CRM.', missing: 'Darf ich Ihren Namen, Ihre Telefonnummer und Ihre Zustimmung zur Kontaktaufnahme aufnehmen?', error: 'Ihre Anfrage konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut oder nutzen Sie die [Kontaktseite](/de/contatti).' },
  fr: { saved: 'Merci ! J’ai transmis votre demande à l’équipe Kalēa® pour vous recontacter et envisager une visite sur place.', pending: 'Merci ! Votre demande est enregistrée pour l’équipe Kalēa® ; la notification immédiate a échoué, mais votre contact reste dans le CRM.', missing: 'Puis-je recueillir votre nom, téléphone et accord pour être recontacté ?', error: 'Votre demande n’a pas pu être finalisée. Réessayez ou utilisez la [page Contact](/fr/contatti).' },
};

async function notifyTelegram(text: string): Promise<boolean> {
  const key = Deno.env.get('LOVABLE_API_KEY');
  const connection = Deno.env.get('TELEGRAM_API_KEY');
  const chat = Deno.env.get('TELEGRAM_NOTIFY_CHAT_ID');
  if (!key || !connection || !chat) { console.error('chatbot Telegram configuration missing'); return false; }
  try {
    const response = await fetch('https://connector-gateway.lovable.dev/telegram/sendMessage', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'X-Connection-Api-Key': connection, 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text }),
    });
    if (!response.ok) { console.error('chatbot Telegram failed', response.status, await response.text()); return false; }
    const result = await response.json();
    if (!result.ok) { console.error('chatbot Telegram rejected', result.description); return false; }
    console.info('chatbot Telegram delivered', result.result?.message_id);
    return true;
  } catch (error) { console.error('chatbot Telegram transport failed', error); return false; }
}

serve(async req => {
  const json = (data: object, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  let language: keyof typeof replies = 'it';
  let convId: string | null = null;
  try {
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: 'Invalid chat request' }, 400);
    const { messages, session_id, conversation_id, page } = parsed.data;
    language = parsed.data.language;
    if (messages[messages.length - 1].role !== 'user') return json({ error: 'User message required' }, 400);
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    let leadId: string | null = null;
    if (conversation_id) {
      // The random session id is the visitor's capability. Never read or write another session's conversation.
      const { data, error } = await db.from('chatbot_conversations').select('id,lead_id').eq('id', conversation_id).eq('session_id', session_id).eq('channel', 'website').maybeSingle();
      if (error) throw error;
      if (!data) return json({ error: 'Conversation not available' }, 403);
      convId = data.id; leadId = data.lead_id;
    } else {
      const { data, error } = await db.from('chatbot_conversations').insert({ session_id, channel: 'website' }).select('id').single();
      if (error || !data) throw error || new Error('Conversation creation failed');
      convId = data.id;
    }
    const last = messages[messages.length - 1];
    const { error: messageError } = await db.from('chatbot_messages').insert({ conversation_id: convId, role: 'user', content: last.content });
    if (messageError) throw messageError;
    const stream = await streamChatCompletion({
      model: 'google/gemini-3-flash-preview',
      messages: [{ role: 'system', content: salesPrompt(language, page, !!leadId) }, ...messages],
      tools: [{ type: 'function', function: {
        name: 'capture_contact',
        description: 'Trasmetti una richiesta al team SOLO dopo consenso esplicito al ricontatto e nome, telefono, richiesta forniti dal cliente. Email facoltativa. Non chiamare se già salvato.',
        parameters: { type: 'object', properties: {
          name: { type: 'string' }, phone: { type: 'string' }, location: { type: 'string' }, email: { type: 'string' },
          request: { type: 'string' }, product: { type: 'string' }, consent: { type: 'boolean', description: 'True SOLO se il cliente ha accettato la trasmissione al team e il ricontatto' },
        }, required: ['name', 'phone', 'request', 'consent'] },
      } }],
    });
    let content = '';
    const calls = new Map<number, { name: string; arguments: string }>();
    // Consume the SDK stream fully on the server; retain the widget's stable JSON contract.
    for await (const event of stream) {
      if (!('choices' in event)) continue;
      for (const choice of event.choices) {
        content += choice.delta.content || '';
        for (const call of choice.delta.tool_calls || []) {
          const current = calls.get(call.index) || { name: '', arguments: '' };
          current.name += call.function?.name || '';
          current.arguments += call.function?.arguments || '';
          calls.set(call.index, current);
        }
      }
    }
    let saved = false;
    let notified = false;
    for (const call of calls.values()) {
      if (call.name !== 'capture_contact' || leadId) continue;
      let args: unknown;
      try { args = JSON.parse(call.arguments); } catch { content = replies[language].missing; continue; }
      const userText = messages.filter(m => m.role === 'user').map(m => m.content).join('\n');
      const contact = validateContact(args, userText);
      if (!contact) { content = replies[language].missing; continue; }
      const { data: lead, error } = await db.from('leads').insert({
        name: contact.name, phone: contact.phone, email: contact.email || null, city: contact.location || null,
        notes: `${contact.request}\nInteresse: ${contact.product || 'Da approfondire'}\nPagina: ${page}\nConsenso al ricontatto fornito in chat.`,
        source: 'chatbot_website', status: 'nuovo', pipeline_stage: 'warm',
      }).select('id').single();
      if (error || !lead) throw error || new Error('Contact save failed');
      leadId = lead.id;
      const { error: linkError } = await db.from('chatbot_conversations').update({ lead_id: lead.id }).eq('id', convId).eq('session_id', session_id);
      if (linkError) throw linkError;
      saved = true;
      notified = await notifyTelegram(telegramContact(contact, page));
      console.info('chatbot contact saved', convId, 'telegram', notified);
      content = notified ? replies[language].saved : replies[language].pending;
    }
    if (!content.trim()) content = replies[language].error;
    const { error: replyError } = await db.from('chatbot_messages').insert({ conversation_id: convId, role: 'assistant', content });
    if (replyError) throw replyError;
    return json({ content, conversation_id: convId, contact_saved: saved, notified });
  } catch (error) {
    if (error instanceof GatewayError) console.error('chatbot AI failure', error.code, error.httpStatus, error.ids);
    else console.error('chatbot request failed', error);
    return json({ content: replies[language].error, conversation_id: convId });
  }
});
