import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from '@/lib/router-compat';
import { Mail, Phone, PhoneCall } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { CALLBACK_SOURCE, CALLBACK_CONSENT, urgentCallbacks, callbackRequest, callbackInterest, callbackTiming, type CallbackLead } from '@/lib/urgentCallbacks';

const when = (iso: string) => new Date(iso).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' });

/** Dashboard: people who asked the site assistant to be called back, with the request and the data they left. */
export default function UrgentCallbacks() {
  const qc = useQueryClient();
  const { data: leads = [], error } = useQuery({
    queryKey: ['urgent-callbacks'],
    queryFn: async (): Promise<CallbackLead[]> => {
      const { data, error } = await supabase.from('leads')
        .select('id, name, phone, email, city, message, notes, project_sqm, created_at, source, status, do_not_contact, archived_at, deleted_at')
        .eq('source', CALLBACK_SOURCE).eq('status', 'nuovo').ilike('notes', `%${CALLBACK_CONSENT}%`).is('archived_at', null).is('deleted_at', null)
        .order('created_at').order('id').limit(200);
      if (error) throw error;
      return urgentCallbacks((data || []) as CallbackLead[]);
    },
  });
  const contacted = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('leads').update({ status: 'contattato', last_interaction_at: new Date().toISOString() }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Segnato come contattato');
      qc.invalidateQueries({ queryKey: ['urgent-callbacks'] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (error) return <div className="bg-white border border-red-300 rounded-xl p-4 text-sm text-red-700">Non riesco a caricare i contatti da richiamare.</div>;
  if (leads.length === 0) return null;

  return (
    <section aria-label="Da richiamare subito" className="bg-white border-2 border-red-300 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-1">
        <PhoneCall className="w-4 h-4 text-red-600" />
        <h2 className="font-bold text-sm">Da richiamare subito</h2>
        <span className="text-xs font-semibold text-red-700 bg-red-50 rounded-full px-2 py-0.5">{leads.length}</span>
      </div>
      <p className="text-xs text-muted-foreground mb-3">Hanno lasciato i dati all'assistente del sito e hanno dato il consenso a essere richiamati.</p>
      <ul className="grid gap-3 md:grid-cols-2">
        {leads.map((l) => {
          const interest = callbackInterest(l); const timing = callbackTiming(l);
          return (
            <li key={l.id} className="rounded-lg border bg-[#F7F1E7] p-3 text-sm">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{l.name || 'Senza nome'}</span>
                <span className="text-xs text-muted-foreground shrink-0">{when(l.created_at)}</span>
              </div>
              <p className="mt-1 whitespace-pre-line">{callbackRequest(l) || 'Richiesta non specificata'}</p>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
                {interest && <><dt className="text-muted-foreground">Interesse</dt><dd>{interest}</dd></>}
                {l.city && <><dt className="text-muted-foreground">Località</dt><dd>{l.city}</dd></>}
                {l.project_sqm && <><dt className="text-muted-foreground">Superficie</dt><dd>{l.project_sqm}</dd></>}
                {timing && <><dt className="text-muted-foreground">Quando richiamare</dt><dd>{timing}</dd></>}
                <dt className="text-muted-foreground">Consenso</dt><dd>Sì, vuole essere richiamato</dd>
              </dl>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {l.phone && <Button asChild size="sm"><a href={`tel:${l.phone.replace(/[^\d+]/g, '')}`}><Phone className="w-3.5 h-3.5 mr-1" />{l.phone}</a></Button>}
                {l.email && <Button asChild size="sm" variant="outline"><a href={`mailto:${l.email}`}><Mail className="w-3.5 h-3.5 mr-1" />{l.email}</a></Button>}
                <Button size="sm" variant="outline" disabled={contacted.isPending} onClick={() => contacted.mutate(l.id)}>Segna contattato</Button>
                <Link to="/admin/leads" className="text-xs underline text-muted-foreground">Apri nei lead</Link>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
