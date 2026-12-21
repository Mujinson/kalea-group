import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { apiError } from '@/lib/api-route';

/** Foto scattata dal telefono, già ridotta: JPEG in base64, al massimo ~700 KB. */
export const PHOTO_BASE64_MAX = 980_000;

/** Salva la foto nella cartella del cantiere come l'utente che la invia (decidono i permessi del cantiere). */
export async function uploadSitePhoto(supabase: SupabaseClient<Database>, siteId: string, prefix: string, base64: string): Promise<{ url: string; size: number; name: string }> {
  let bytes: Uint8Array;
  try {
    bytes = Uint8Array.from(atob(base64.replace(/^data:image\/\w+;base64,/, '')), (ch) => ch.charCodeAt(0));
  } catch {
    throw apiError(400, 'FOTO_NON_VALIDA');
  }
  // Solo JPEG: è il formato in cui l'app riduce ogni foto prima di inviarla.
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) throw apiError(400, 'FOTO_NON_VALIDA');
  const name = `${prefix}-${Date.now()}.jpg`;
  const path = `${siteId}/${name}`;
  const { error } = await supabase.storage.from('site-media').upload(path, bytes, { contentType: 'image/jpeg', cacheControl: '3600', upsert: false });
  if (error) {
    console.warn('[phone] site photo upload refused', error.message);
    throw apiError(403, 'FOTO_NON_CONSENTITA');
  }
  const { data } = supabase.storage.from('site-media').getPublicUrl(path);
  return { url: data.publicUrl, size: bytes.length, name };
}
