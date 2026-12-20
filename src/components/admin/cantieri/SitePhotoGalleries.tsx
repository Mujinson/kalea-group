import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Camera, Star, Archive } from 'lucide-react';

const PHASES = [
  { value: 'prima', label: 'Prima' },
  { value: 'durante', label: 'Durante' },
  { value: 'dopo', label: 'Dopo' },
] as const;

export async function uploadSitePhotos(siteId: string, phase: string, files: File[]) {
  let ok = 0;
  for (const file of files) {
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${siteId}/${phase}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('site-media').upload(path, file);
    if (error) { toast.error(`Errore upload: ${file.name}`); continue; }
    const { data: u } = supabase.storage.from('site-media').getPublicUrl(path);
    const type = file.type.startsWith('video') ? 'video' : 'image';
    await (supabase as any).from('site_media').insert({ site_id: siteId, file_url: u.publicUrl, file_name: file.name, file_type: type, file_size: file.size, photo_phase: phase });
    ok++;
  }
  return ok;
}

/** Tre gallerie Prima / Durante / Dopo con copertina e archiviazione (le foto non si cancellano). */
const SitePhotoGalleries = ({ siteId }: { siteId: string }) => {
  const qc = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [target, setTarget] = useState<string>('durante');
  const [busy, setBusy] = useState(false);
  const { data: media } = useQuery({
    queryKey: ['site-photos', siteId],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from('site_media').select('*').eq('site_id', siteId).is('archived_at', null).order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as any[];
    },
  });
  const refresh = () => { qc.invalidateQueries({ queryKey: ['site-photos', siteId] }); qc.invalidateQueries({ queryKey: ['site-media', siteId] }); qc.invalidateQueries({ queryKey: ['site-covers'] }); };
  const pick = (phase: string) => { setTarget(phase); inputRef.current?.click(); };
  const onFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setBusy(true);
    const n = await uploadSitePhotos(siteId, target, files);
    setBusy(false);
    if (inputRef.current) inputRef.current.value = '';
    toast.success(`${n} foto caricate`);
    refresh();
  };
  const setCover = async (id: string) => {
    await (supabase as any).from('site_media').update({ is_cover: false }).eq('site_id', siteId).eq('is_cover', true);
    await (supabase as any).from('site_media').update({ is_cover: true }).eq('id', id);
    toast.success('Foto di copertina impostata');
    refresh();
  };
  const archive = async (id: string) => {
    await (supabase as any).from('site_media').update({ archived_at: new Date().toISOString(), is_cover: false }).eq('id', id);
    toast.success('Foto archiviata');
    refresh();
  };
  const images = (media || []).filter((m) => m.file_type === 'image' || m.file_type === 'video');
  return (
    <div className="space-y-4">
      <input ref={inputRef} type="file" accept="image/*,video/*" multiple capture={undefined} className="hidden" onChange={onFiles} />
      {PHASES.map((p) => {
        const list = images.filter((m) => (m.photo_phase || 'durante') === p.value);
        return (
          <section key={p.value} className="rounded-xl border bg-white p-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">{p.label} <span className="text-muted-foreground font-normal">({list.length})</span></h3>
              <Button size="sm" className="min-h-[40px]" disabled={busy} onClick={() => pick(p.value)}><Camera className="w-4 h-4 mr-1" /> Aggiungi foto</Button>
            </div>
            {list.length === 0 ? <p className="text-sm text-muted-foreground">Nessuna foto.</p> : (
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                {list.map((m) => (
                  <div key={m.id} className="relative group aspect-square overflow-hidden rounded-lg bg-muted">
                    {m.file_type === 'video' ? <video src={m.file_url} className="h-full w-full object-cover" /> :
                      <a href={m.file_url} target="_blank" rel="noreferrer"><img src={m.file_url} alt={m.file_name} loading="lazy" className="h-full w-full object-cover" /></a>}
                    <div className="absolute inset-x-0 bottom-0 flex justify-between p-1">
                      <button type="button" aria-label="Copertina" onClick={() => setCover(m.id)} className={`rounded-[0.25rem] bg-black/50 p-1.5 ${m.is_cover ? 'text-yellow-300' : 'text-white'}`}><Star className="w-4 h-4" /></button>
                      <button type="button" aria-label="Archivia" onClick={() => archive(m.id)} className="rounded-[0.25rem] bg-black/50 p-1.5 text-white"><Archive className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
export default SitePhotoGalleries;
