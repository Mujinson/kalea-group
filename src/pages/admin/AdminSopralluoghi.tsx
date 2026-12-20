import { useState } from 'react';
import { Link, useSearchParams } from '@/lib/router-compat';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarClock, Mail, MapPin, MessageCircle, Phone, Ruler } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import type { Tables, TablesUpdate } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { CrmEmptyState, PageHeader, StatusSelectPill, type StatusOption } from '@/components/admin/crm-ui';

type Request = Tables<'landing_requests'>;
type Status = 'nuova' | 'contattato' | 'fissato' | 'eseguito' | 'annullata';

const STATUSES: StatusOption<Status>[] = [
  { value: 'nuova', label: 'Nuova', tone: 'danger' },
  { value: 'contattato', label: 'Contattato', tone: 'info' },
  { value: 'fissato', label: 'Sopralluogo fissato', tone: 'warning' },
  { value: 'eseguito', label: 'Eseguito', tone: 'success' },
  { value: 'annullata', label: 'Annullata', tone: 'neutral' },
];
const TABS: { value: Status | 'tutte'; label: string }[] = [
  { value: 'tutte', label: 'Tutte' },
  { value: 'nuova', label: 'Nuove' },
  { value: 'contattato', label: 'Contattati' },
  { value: 'fissato', label: 'Fissati' },
  { value: 'eseguito', label: 'Eseguiti' },
  { value: 'annullata', label: 'Annullate' },
];
const PAGE_SIZE = 20;

const when = (iso: string) => new Date(iso).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' });
/** Value of a datetime-local field for a stored instant, in the browser's time zone. */
const toLocalInput = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const waNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  return digits.startsWith('39') || phone.trim().startsWith('+') ? digits : `39${digits}`;
};

/** CRM: site-survey requests sent from the public site, newest first. */
export default function AdminSopralluoghi() {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find((t) => t.value === params.get('stato'))?.value ?? 'tutte') as Status | 'tutte';
  const page = Math.max(1, Number(params.get('pagina')) || 1);

  const counts = useQuery({
    queryKey: ['sopralluoghi', 'conteggi'],
    queryFn: async () => {
      const results = await Promise.all(STATUSES.map((s) => supabase.from('landing_requests').select('id', { count: 'exact', head: true }).eq('status', s.value)));
      const out = { tutte: 0 } as Record<Status | 'tutte', number>;
      results.forEach((r, i) => {
        if (r.error) throw r.error;
        out[STATUSES[i]!.value] = r.count ?? 0;
        out.tutte += r.count ?? 0;
      });
      return out;
    },
  });

  const list = useQuery({
    queryKey: ['sopralluoghi', 'elenco', tab, page],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      let q = supabase.from('landing_requests').select('*', { count: 'exact' });
      if (tab !== 'tutte') q = q.eq('status', tab);
      const { data, error, count } = await q.order('created_at', { ascending: false }).order('id').range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
      if (error) throw error;
      return { rows: (data ?? []) as Request[], total: count ?? 0 };
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: TablesUpdate<'landing_requests'> }) => {
      const { error } = await supabase.from('landing_requests').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Salvato');
      qc.invalidateQueries({ queryKey: ['sopralluoghi'] });
    },
    onError: (e: Error) => toast.error(`Non salvato: ${e.message}`),
  });

  const go = (next: { stato?: string; pagina?: number }) =>
    setParams((prev) => {
      const p = new URLSearchParams(prev);
      if (next.stato !== undefined) { if (next.stato === 'tutte') p.delete('stato'); else p.set('stato', next.stato); p.delete('pagina'); }
      if (next.pagina !== undefined) { if (next.pagina <= 1) p.delete('pagina'); else p.set('pagina', String(next.pagina)); }
      return p;
    });

  const rows = list.data?.rows ?? [];
  const pages = Math.max(1, Math.ceil((list.data?.total ?? 0) / PAGE_SIZE));

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb={['Clienti e preventivi', 'Sopralluoghi']}
        title="Sopralluoghi"
        subtitle="Richieste di sopralluogo arrivate dal sito. Ogni richiesta arriva anche su Telegram e crea il lead."
      />

      <div role="tablist" aria-label="Stato delle richieste" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.value} role="tab" aria-selected={tab === t.value} onClick={() => go({ stato: t.value })}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${tab === t.value ? 'border-foreground bg-foreground text-background' : 'border-border bg-white hover:border-foreground/40'}`}
          >
            {t.label} <span className="ml-1 tabular-nums opacity-70">{counts.data ? counts.data[t.value] : '…'}</span>
          </button>
        ))}
      </div>

      {list.error ? (
        <div className="rounded-xl border border-red-300 bg-white p-4 text-sm text-red-700">Non riesco a caricare le richieste di sopralluogo.</div>
      ) : list.isLoading ? (
        <p className="text-sm text-muted-foreground">Caricamento…</p>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border bg-white">
          <CrmEmptyState icon={<Ruler className="h-6 w-6" />} title="Nessuna richiesta" description="Le richieste inviate dalla pagina Sopralluogo del sito compaiono qui." />
        </div>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {rows.map((r) => <RequestCard key={r.id} r={r} onSave={(patch) => update.mutateAsync({ id: r.id, patch })} />)}
        </ul>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between pb-16 text-sm">
          <span className="text-muted-foreground">Pagina {page} di {pages} · {list.data?.total} richieste</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => go({ pagina: page - 1 })}>Precedente</Button>
            <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => go({ pagina: page + 1 })}>Successiva</Button>
          </div>
        </div>
      )}
    </div>
  );
}

function RequestCard({ r, onSave }: { r: Request; onSave: (patch: TablesUpdate<'landing_requests'>) => Promise<void> }) {
  const [scheduled, setScheduled] = useState(toLocalInput(r.scheduled_at));
  const [notes, setNotes] = useState(r.internal_notes ?? '');
  const place = [r.address, r.city].filter(Boolean).join(', ');

  const saveScheduled = () => {
    if (scheduled === toLocalInput(r.scheduled_at)) return;
    const patch: TablesUpdate<'landing_requests'> = { scheduled_at: scheduled ? new Date(scheduled).toISOString() : null };
    // A date means the visit is booked: move an open request forward by itself.
    if (scheduled && (r.status === 'nuova' || r.status === 'contattato')) patch.status = 'fissato';
    void onSave(patch).catch(() => undefined);
  };
  const saveNotes = () => {
    if (notes === (r.internal_notes ?? '')) return;
    void onSave({ internal_notes: notes.trim() || null }).catch(() => undefined);
  };

  return (
    <li className="rounded-xl border bg-white p-4 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-base font-semibold">{r.name}</h2>
          <p className="text-xs text-muted-foreground">Ricevuta il {when(r.created_at)}{r.language && r.language !== 'it' ? ` · lingua ${r.language.toUpperCase()}` : ''}</p>
        </div>
        <StatusSelectPill<Status> value={r.status as Status} options={STATUSES} onChange={(status) => onSave({ status })} />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button asChild size="sm" variant="outline"><a href={`tel:${r.phone.replace(/\s/g, '')}`}><Phone className="mr-1.5 h-3.5 w-3.5" />{r.phone}</a></Button>
        <Button asChild size="sm" variant="outline"><a href={`https://wa.me/${waNumber(r.phone)}`} target="_blank" rel="noopener noreferrer"><MessageCircle className="mr-1.5 h-3.5 w-3.5" />WhatsApp</a></Button>
        {r.email && <Button asChild size="sm" variant="outline"><a href={`mailto:${r.email}`}><Mail className="mr-1.5 h-3.5 w-3.5" />{r.email}</a></Button>}
        {place && <Button asChild size="sm" variant="outline"><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`} target="_blank" rel="noopener noreferrer"><MapPin className="mr-1.5 h-3.5 w-3.5" />Mappa</a></Button>}
      </div>

      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg bg-[#F7F1E7] p-3">
        <dt className="text-muted-foreground">Lavoro</dt><dd>{r.work_type || 'Non specificato'}</dd>
        <dt className="text-muted-foreground">Luogo</dt><dd>{place || 'Non specificato'}</dd>
        {r.surface_sqm != null && <><dt className="text-muted-foreground">Superficie</dt><dd>circa {Number(r.surface_sqm).toLocaleString('it-IT')} m²</dd></>}
        {r.preferred_time && <><dt className="text-muted-foreground">Richiamare</dt><dd>{r.preferred_time}</dd></>}
        {r.source_page && <><dt className="text-muted-foreground">Pagina</dt><dd className="break-all">{r.source_page}</dd></>}
      </dl>

      {r.message && <p className="mt-3 whitespace-pre-line border-l-2 border-border pl-3 text-sm leading-relaxed">{r.message}</p>}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><CalendarClock className="h-3.5 w-3.5" />Data del sopralluogo</span>
          <input
            type="datetime-local" value={scheduled} onChange={(e) => setScheduled(e.target.value)} onBlur={saveScheduled}
            className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Note interne</span>
          <textarea
            rows={2} value={notes} maxLength={2000} onChange={(e) => setNotes(e.target.value)} onBlur={saveNotes}
            className="w-full rounded-md border border-input bg-white px-2 py-1.5 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
          />
        </label>
      </div>

      {r.lead_id && <p className="mt-3 text-xs text-muted-foreground">Lead creato automaticamente: lo trovi in <Link to="/admin/leads" className="underline">Lead</Link>.</p>}
    </li>
  );
}
