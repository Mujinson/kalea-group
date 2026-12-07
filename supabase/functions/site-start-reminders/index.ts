// Every morning: Telegram notice 2 working days before each site starts.
// Dedup per (site, start date), so a moved site gets one notice for its new date.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { authenticateCronRequest } from '../_shared/cron-auth.ts';
import { workingDaysBefore } from '../_shared/schedule.ts';

const BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN') || '';
const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY') || '';

async function send(chat_id: string, text: string) {
  if (BOT_TOKEN) {
    const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id, text, parse_mode: 'HTML' }),
    });
    if (r.ok) return true;
    console.error('telegram direct', r.status, await r.text());
  }
  const r2 = await fetch('https://connector-gateway.lovable.dev/telegram/sendMessage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${LOVABLE_API_KEY}`, 'X-Connection-Api-Key': Deno.env.get('TELEGRAM_API_KEY') || '' },
    body: JSON.stringify({ chat_id, text, parse_mode: 'HTML' }),
  });
  if (!r2.ok) console.error('telegram gateway', r2.status, await r2.text());
  return r2.ok;
}

const it = (d: string) => d.split('-').reverse().join('/');
const esc = (s: string) => String(s ?? '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]!));

Deno.serve(async (req) => {
  const denied = authenticateCronRequest(req);
  if (denied) return denied;
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date());

  const { data: sites, error } = await sb.from('construction_sites')
    .select('id, project_name, city, address, planned_start_date, status')
    .not('status', 'in', '(completato,chiuso,annullato,in_corso)')
    .gte('planned_start_date', today);
  if (error) return new Response(error.message, { status: 500 });

  // Notify when today is on/after the "2 working days before" mark (catches weekends too).
  const due = (sites ?? []).filter((s) => s.planned_start_date && workingDaysBefore(s.planned_start_date, 2) <= today);
  if (!due.length) return Response.json({ sent: 0 });

  const { data: chats } = await sb.from('telegram_allowed_chats').select('chat_id').eq('approved', true);
  let sent = 0;
  for (const s of due) {
    const { error: dupErr } = await sb.from('site_start_reminders_sent').insert({ site_id: s.id, start_date: s.planned_start_date });
    if (dupErr) continue; // already notified for this date
    const { data: asg } = await sb.from('crew_assignments').select('crews(name)').eq('site_id', s.id);
    const crews = (asg ?? []).map((a: any) => a.crews?.name).filter(Boolean).join(', ');
    const text = `🏗️ <b>Sta per iniziare il cantiere ${esc(s.project_name)}</b>\nInizio: ${it(s.planned_start_date)}\n` +
      `${s.address || s.city ? `Indirizzo: ${esc([s.address, s.city].filter(Boolean).join(', '))}\n` : ''}${crews ? `Squadra: ${esc(crews)}` : 'Nessuna squadra assegnata'}`;
    for (const c of chats ?? []) if (await send(c.chat_id, text)) sent++;
  }
  return Response.json({ sent, sites: due.length });
});
