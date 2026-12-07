// Planner/economics tools for the CRM assistant. Writes are proposals: the
// user confirms them in the chat before anything changes.
import { firstFreeSlot, shiftKeepingDuration, type Busy } from '../_shared/schedule.ts';

const OPEN = ['completato', 'chiuso', 'annullato'];
const eur = (n: number) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(n || 0);
const it = (d?: string | null) => (d ? d.split('-').reverse().join('/') : '—');

export const PLANNER_TOOLS = [
  { type: 'function', function: { name: 'list_sites', description: 'Cerca cantieri per nome/città/cliente (testo libero) e restituisce id, nome, città, stato, date pianificate/reali, prezzo pattuito.', parameters: { type: 'object', properties: { query: { type: 'string' }, include_closed: { type: 'boolean' } } } } },
  { type: 'function', function: { name: 'get_site_economics', description: 'Prezzo pattuito, costi materiali, spese, utile approssimativo di un cantiere. Per il dettaglio preciso rimanda alla scheda cantiere.', parameters: { type: 'object', properties: { site_id: { type: 'string' } }, required: ['site_id'] } } },
  { type: 'function', function: { name: 'find_free_slot', description: 'Trova il primo periodo libero di N giorni lavorativi (salta weekend e festivi italiani) guardando cantieri pianificati e assegnazioni squadre. Restituisce il primo slot globale e per squadra.', parameters: { type: 'object', properties: { working_days: { type: 'number' }, from_date: { type: 'string', description: 'YYYY-MM-DD, default oggi' } }, required: ['working_days'] } } },
  { type: 'function', function: { name: 'propose_move_site', description: 'PROPONE lo spostamento di un cantiere a una nuova data di inizio (mantiene la durata in giorni lavorativi salvo new_end_date). Non applica: l\'utente conferma.', parameters: { type: 'object', properties: { site_id: { type: 'string' }, new_start_date: { type: 'string' }, new_end_date: { type: 'string' } }, required: ['site_id', 'new_start_date'] } } },
  { type: 'function', function: { name: 'propose_set_site_price', description: 'PROPONE di cambiare il prezzo finale pattuito col cliente (IVA inclusa) di un cantiere. Solo admin.', parameters: { type: 'object', properties: { site_id: { type: 'string' }, amount: { type: 'number' } }, required: ['site_id', 'amount'] } } },
  { type: 'function', function: { name: 'propose_add_expense', description: 'PROPONE di aggiungere una spesa a un cantiere. expense_type: materiali, noleggio, attrezzatura, altro. Solo admin.', parameters: { type: 'object', properties: { site_id: { type: 'string' }, amount: { type: 'number' }, description: { type: 'string' }, expense_type: { type: 'string' }, expense_date: { type: 'string' } }, required: ['site_id', 'amount', 'description'] } } },
];

export const PLANNER_TOOL_NAMES = new Set(PLANNER_TOOLS.map((t) => t.function.name));

type Ctx = { role: string; userId: string; today: string };

async function getSite(sb: any, id: string) {
  const { data } = await sb.from('construction_sites').select('id, project_name, city, status, planned_start_date, planned_end_date, start_date, end_date, contract_amount, budget_amount').eq('id', id).maybeSingle();
  return data;
}
const effective = (s: any) => {
  const closed = ['completato', 'chiuso'].includes(s.status);
  return closed ? { start: s.start_date ?? s.planned_start_date, end: s.end_date ?? s.planned_end_date } : { start: s.planned_start_date ?? s.start_date, end: s.planned_end_date ?? s.end_date };
};

async function propose(sb: any, ctx: Ctx, tool: string, payload: any, summary: string, before: any) {
  const { data, error } = await sb.from('assistant_pending_actions').insert({ user_id: ctx.userId, tool, payload, summary, before_values: before }).select('id').single();
  if (error) return { error: error.message };
  return { pending_action_id: data.id, summary, note: 'Proposta creata: l\'utente vedrà un pulsante Conferma. Digli di confermare.' };
}

export async function runPlannerTool(sb: any, name: string, args: any, ctx: Ctx) {
  if (name === 'list_sites') {
    let q = sb.from('construction_sites').select('id, project_name, city, address, status, planned_start_date, planned_end_date, start_date, end_date, contract_amount').order('planned_start_date', { ascending: true }).limit(25);
    if (!args.include_closed) q = q.not('status', 'in', `(${OPEN.join(',')})`);
    if (args.query) q = q.or(`project_name.ilike.%${String(args.query).replace(/[%,()]/g, '')}%,city.ilike.%${String(args.query).replace(/[%,()]/g, '')}%`);
    const { data, error } = await q;
    return error ? { error: error.message } : { sites: data };
  }
  if (name === 'get_site_economics') {
    if (ctx.role !== 'admin') return { error: 'Solo admin' };
    const s = await getSite(sb, args.site_id);
    if (!s) return { error: 'Cantiere non trovato' };
    const [{ data: mats }, { data: exps }] = await Promise.all([
      sb.from('site_materials').select('total_cost, quantity, unit_cost').eq('site_id', s.id),
      sb.from('site_expenses').select('amount, expense_type, description').eq('site_id', s.id),
    ]);
    const materials = (mats ?? []).reduce((a: number, m: any) => a + Number(m.total_cost ?? (Number(m.quantity || 0) * Number(m.unit_cost || 0))), 0);
    const covered = ['manodopera', 'trasporto', 'alloggio', 'vitto'];
    const other = (exps ?? []).filter((e: any) => !covered.includes(e.expense_type)).reduce((a: number, e: any) => a + Number(e.amount || 0), 0);
    return { site: s.project_name, prezzo_pattuito: s.contract_amount ?? s.budget_amount, materiali: materials, altre_spese: other, nota: 'Le giornate operai (260/350 €/g tutto compreso) e l\'utile netto esatto sono nel riquadro Economics della scheda cantiere.' };
  }
  if (name === 'find_free_slot') {
    const from = args.from_date || ctx.today;
    const days = Math.max(1, Math.round(Number(args.working_days) || 1));
    const [{ data: sites }, { data: asg }, { data: crews }] = await Promise.all([
      sb.from('construction_sites').select('id, project_name, status, planned_start_date, planned_end_date, start_date, end_date').not('status', 'in', '(completato,chiuso,annullato)'),
      sb.from('crew_assignments').select('crew_id, start_date, end_date').gte('end_date', from),
      sb.from('crews').select('id, name'),
    ]);
    const busyAll: Busy[] = (sites ?? []).map(effective).filter((w: any) => w.start).map((w: any) => ({ start: w.start, end: w.end ?? w.start }));
    const perCrew = (crews ?? []).map((c: any) => {
      const busy = (asg ?? []).filter((a: any) => a.crew_id === c.id).map((a: any) => ({ start: a.start_date, end: a.end_date }));
      return { squadra: c.name, ...firstFreeSlot(busy, days, from) };
    });
    return { working_days: days, primo_spazio_senza_cantieri: firstFreeSlot(busyAll, days, from), per_squadra: perCrew, cantieri_occupati: (sites ?? []).map((s: any) => ({ nome: s.project_name, ...effective(s) })) };
  }
  if (name === 'propose_move_site') {
    if (!['admin', 'ibrido'].includes(ctx.role)) return { error: 'Non hai i permessi per spostare cantieri' };
    const s = await getSite(sb, args.site_id);
    if (!s) return { error: 'Cantiere non trovato' };
    const w = effective(s);
    const shifted = w.start ? shiftKeepingDuration(w.start, w.end, args.new_start_date) : { start: args.new_start_date, end: null };
    const end = args.new_end_date || shifted.end;
    return propose(sb, ctx, 'move_site', { site_id: s.id, start: args.new_start_date, end }, `Sposto "${s.project_name}" dal ${it(w.start)}–${it(w.end)} al ${it(args.new_start_date)}–${it(end)}`, { planned_start_date: s.planned_start_date, planned_end_date: s.planned_end_date });
  }
  if (name === 'propose_set_site_price') {
    if (ctx.role !== 'admin') return { error: 'Solo admin' };
    const s = await getSite(sb, args.site_id);
    if (!s) return { error: 'Cantiere non trovato' };
    return propose(sb, ctx, 'set_site_price', { site_id: s.id, amount: Number(args.amount) }, `Prezzo finale "${s.project_name}": ${eur(s.contract_amount ?? s.budget_amount)} → ${eur(Number(args.amount))} (IVA incl.)`, { contract_amount: s.contract_amount });
  }
  if (name === 'propose_add_expense') {
    if (ctx.role !== 'admin') return { error: 'Solo admin' };
    const s = await getSite(sb, args.site_id);
    if (!s) return { error: 'Cantiere non trovato' };
    const payload = { site_id: s.id, amount: Number(args.amount), description: String(args.description).slice(0, 300), expense_type: args.expense_type || 'altro', expense_date: args.expense_date || ctx.today };
    return propose(sb, ctx, 'add_expense', payload, `Aggiungo spesa ${eur(payload.amount)} "${payload.description}" a "${s.project_name}"`, null);
  }
  return { error: `Unknown tool ${name}` };
}

/** Executes or undoes a confirmed action. */
export async function decideAction(sb: any, userId: string, id: string, decision: 'confirm' | 'cancel' | 'undo') {
  const { data: a } = await sb.from('assistant_pending_actions').select('*').eq('id', id).eq('user_id', userId).maybeSingle();
  if (!a) return { error: 'Azione non trovata' };
  if (decision === 'cancel') {
    if (a.status !== 'pending') return { error: 'Già decisa' };
    await sb.from('assistant_pending_actions').update({ status: 'cancelled', decided_at: new Date().toISOString() }).eq('id', id);
    return { ok: true, message: 'Annullato, non ho cambiato nulla.' };
  }
  const p = a.payload;
  if (decision === 'confirm') {
    if (a.status !== 'pending') return { error: 'Già decisa' };
    let err: any = null; let before = a.before_values;
    if (a.tool === 'move_site') ({ error: err } = await sb.from('construction_sites').update({ planned_start_date: p.start, planned_end_date: p.end }).eq('id', p.site_id));
    else if (a.tool === 'set_site_price') ({ error: err } = await sb.from('construction_sites').update({ contract_amount: p.amount }).eq('id', p.site_id));
    else if (a.tool === 'add_expense') {
      const r = await sb.from('site_expenses').insert({ site_id: p.site_id, amount: p.amount, description: p.description, expense_type: p.expense_type, expense_date: p.expense_date, added_by: userId }).select('id').single();
      err = r.error; before = { inserted_id: r.data?.id };
    }
    if (err) return { error: err.message };
    await sb.from('assistant_pending_actions').update({ status: 'done', before_values: before, decided_at: new Date().toISOString() }).eq('id', id);
    return { ok: true, message: `Fatto: ${a.summary}.` };
  }
  if (a.status !== 'done') return { error: 'Si può annullare solo un\'azione eseguita' };
  const b = a.before_values || {};
  let err: any = null;
  if (a.tool === 'move_site') ({ error: err } = await sb.from('construction_sites').update(b).eq('id', p.site_id));
  else if (a.tool === 'set_site_price') ({ error: err } = await sb.from('construction_sites').update(b).eq('id', p.site_id));
  else if (a.tool === 'add_expense' && b.inserted_id) ({ error: err } = await sb.from('site_expenses').delete().eq('id', b.inserted_id));
  if (err) return { error: err.message };
  await sb.from('assistant_pending_actions').update({ status: 'undone' }).eq('id', id);
  return { ok: true, message: 'Modifica annullata, tutto come prima.' };
}
