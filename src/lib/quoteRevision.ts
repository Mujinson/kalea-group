/**
 * Revisioni di un preventivo: KAL-2026-037 → KAL-2026-037/B → /C …
 * L'originale è la "A" sottintesa; dopo Z si prosegue con AA, AB…
 */
import type { SupabaseClient } from '@supabase/supabase-js';

const SUFFIX = /\/([A-Z]+)$/;

/** Numero senza la lettera di revisione. */
export function revisionBase(quoteNumber: string): string {
  return quoteNumber.trim().replace(SUFFIX, '');
}

const lettersToIndex = (letters: string) =>
  [...letters].reduce((n, ch) => n * 26 + (ch.charCodeAt(0) - 64), 0);

const indexToLetters = (index: number) => {
  let n = index;
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
};

/**
 * Prossimo numero di revisione, guardando tutti i numeri già usati:
 * la lettera successiva alla più alta esistente, mai prima della B.
 */
export function nextRevisionNumber(quoteNumber: string, existingNumbers: readonly (string | null | undefined)[]): string {
  const base = revisionBase(quoteNumber);
  let max = 1; // l'originale vale "A"
  for (const raw of [quoteNumber, ...existingNumbers]) {
    const value = (raw ?? '').trim();
    if (revisionBase(value) !== base) continue;
    const letters = SUFFIX.exec(value)?.[1];
    if (letters) max = Math.max(max, lettersToIndex(letters));
  }
  return `${base}/${indexToLetters(max + 1)}`;
}

/**
 * Duplica un preventivo salvato come nuova revisione in bozza.
 * L'originale non viene toccato; vendita, cantiere e date di invio/accettazione
 * restano solo sull'originale.
 */
export async function createQuoteRevision(client: SupabaseClient<any>, quoteId: string, createdBy?: string | null): Promise<{ id: string; quote_number: string }> {
  const { data: source, error } = await client.from('quotes').select('*').eq('id', quoteId).maybeSingle();
  if (error) throw error;
  if (!source) throw new Error('Preventivo non trovato');
  const number = String(source.quote_number ?? '').trim();
  if (!number) throw new Error('Il preventivo non ha un numero: assegnalo e salva prima di creare la revisione');

  const base = revisionBase(number);
  const { data: siblings, error: siblingsError } = await client
    .from('quotes')
    .select('quote_number')
    .like('quote_number', `${base.replace(/[\\%_]/g, '\\$&')}%`);
  if (siblingsError) throw siblingsError;
  const quote_number = nextRevisionNumber(number, (siblings ?? []).map((r: { quote_number: string | null }) => r.quote_number));

  const { id: _id, created_at: _c, updated_at: _u, ...rest } = source;
  const data = source.quote_data && typeof source.quote_data === 'object' ? source.quote_data : null;
  const { data: created, error: insertError } = await client
    .from('quotes')
    .insert({
      ...rest,
      quote_number,
      status: 'draft',
      sent_date: null,
      accepted_date: null,
      converted_sale_id: null,
      site_id: null,
      ...(createdBy ? { created_by: createdBy } : {}),
      quote_data: data ? { ...data, stato: 'bozza', revisionOf: source.id } : data,
    })
    .select('id, quote_number')
    .single();
  if (insertError) throw insertError;
  return created as { id: string; quote_number: string };
}
