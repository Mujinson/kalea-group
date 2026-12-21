import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { apiError } from '@/lib/api-route';

export type PhoneRole = 'direzione' | 'operaio' | 'commerciale' | 'nessuno';

/** Sezione dell'app per l'utente: stessa priorità del sito (admin > ibrido > commerciale > operaio). */
export async function resolvePhoneRole(supabase: SupabaseClient<Database>, userId: string): Promise<PhoneRole> {
  const { data, error } = await supabase.from('user_roles').select('role').eq('user_id', userId);
  if (error) throw error;
  const roles = (data || []).map((r) => r.role as string);
  if (roles.includes('admin')) return 'direzione';
  if (roles.includes('ibrido') || roles.includes('operaio')) return 'operaio';
  if (roles.includes('commerciale')) return 'commerciale';
  return 'nessuno';
}

/** Le sezioni della direzione rispondono solo agli amministratori. */
export async function requireDirezione(supabase: SupabaseClient<Database>, userId: string): Promise<void> {
  if ((await resolvePhoneRole(supabase, userId)) !== 'direzione') throw apiError(403, 'Riservato alla direzione');
}

/** Timbrature e cantieri assegnati: solo operai e profili ibridi. */
export async function requireOperaio(supabase: SupabaseClient<Database>, userId: string): Promise<void> {
  if ((await resolvePhoneRole(supabase, userId)) !== 'operaio') throw apiError(403, 'Riservato agli operai');
}

/** Lead e commissioni nell'app: solo i profili ibridi (posatore + commerciale). */
export async function isIbrido(supabase: SupabaseClient<Database>, userId: string): Promise<boolean> {
  const { data, error } = await supabase.from('user_roles').select('role').eq('user_id', userId);
  if (error) throw error;
  const roles = (data || []).map((r) => r.role as string);
  return roles.includes('ibrido') && !roles.includes('admin');
}

/** Nome da mostrare nei messaggi e nelle segnalazioni: scheda operaio, poi scheda commerciale. */
export async function phoneDisplayName(supabase: SupabaseClient<Database>, userId: string): Promise<{ name: string | null; phone: string | null }> {
  const { data: w } = await supabase.from('workers').select('first_name, last_name, phone').eq('user_id', userId).maybeSingle();
  if (w) return { name: [w.first_name, w.last_name].filter(Boolean).join(' ').trim() || null, phone: w.phone?.trim() || null };
  const { data: s } = await supabase.from('salespeople').select('first_name, last_name, phone').eq('user_id', userId).maybeSingle();
  if (s) return { name: [s.first_name, s.last_name].filter(Boolean).join(' ').trim() || null, phone: s.phone?.trim() || null };
  return { name: null, phone: null };
}

export const iso = (v: string) => new Date(v).toISOString();
