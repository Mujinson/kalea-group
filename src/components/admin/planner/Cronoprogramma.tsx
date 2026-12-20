import { useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { ChevronLeft, ChevronRight, FileDown, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { resolveSiteDates } from '@/lib/planner';
import { holidayName, isItalianWorkingDay, isSunday, SUNDAY_LABEL } from '@/lib/italianHolidays';
import { addDays, cascadePhases, crewConflicts, diffDays, type Phase } from '@/lib/schedule';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

type Props = { sites: any[]; assignments: any[]; crews: { id: string; name: string }[]; onChanged: () => void };
type Drag = { kind: 'site' | 'phase'; id: string; mode: 'move' | 'resize'; startX: number; start: string; end: string; dx: number };
type Pending = { kind: 'site' | 'phase'; id: string; name: string; start: string; end: string; oldStart: string; oldEnd: string };

const SCALES = { giorni: 32, settimane: 14, mesi: 5 } as const;
const today = new Date().toISOString().slice(0, 10);
const it = (d: string) => d.split('-').reverse().join('/');
const isOff = (d: string) => !isItalianWorkingDay(d);

export default function Cronoprogramma({ sites, assignments, crews, onChanged }: Props) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [scale, setScale] = useState<keyof typeof SCALES>('giorni');
  const [from, setFrom] = useState(addDays(today, -7));
  const [drag, setDrag] = useState<Drag | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [newPhase, setNewPhase] = useState<{ siteId: string; name: string; days: string } | null>(null);
  const px = SCALES[scale];
  const span = scale === 'giorni' ? 42 : scale === 'settimane' ? 120 : 365;
  const days = useMemo(() => Array.from({ length: span }, (_, i) => addDays(from, i)), [from, span]);
  const dragRef = useRef<Drag | null>(null);

  const { data: phases = [] } = useQuery({
    queryKey: ['site-phases'],
    queryFn: async () => ((await supabase.from('site_phases').select('*').order('sort')).data ?? []) as Phase[],
  });

  const rows = useMemo(() => sites
    .filter((s) => !['annullato'].includes(s.status))
    .map((s) => ({ s, w: resolveSiteDates(s) }))
    .filter(({ w }) => w.start)
    .map(({ s, w }) => ({ s: { ...s, project_name: s.project_name || s.name || [s.contact_name, s.contact_surname].filter(Boolean).join(' ') || s.city || 'Cantiere senza nome' }, start: w.start as string, end: (w.end || w.start) as string }))
    .filter((r) => r.end >= from && r.start <= days[days.length - 1]!)
    .sort((a, b) => a.start.localeCompare(b.start)), [sites, from, days]);

  const conflicts = useMemo(() => crewConflicts(assignments), [assignments]);
  const conflictSites = new Set(assignments.filter((a) => conflicts.has(a.id)).map((a) => a.site_id));
  const crewName = (id: string) => crews.find((c) => c.id === id)?.name ?? '';

  const bar = (start: string, end: string, d: Drag | null, id: string) => {
    let s = start, e = end;
    if (d && d.id === id) {
      const shift = Math.round(d.dx / px);
      if (d.mode === 'move') { s = addDays(start, shift); e = addDays(end, shift); } else e = addDays(end, Math.max(shift, -diffDays(start, end)));
    }
    return { s, e, left: diffDays(from, s) * px, width: (diffDays(s, e) + 1) * px };
  };

  const onDown = (ev: React.PointerEvent, kind: Drag['kind'], id: string, mode: Drag['mode'], start: string, end: string) => {
    ev.stopPropagation();
    (ev.target as HTMLElement).setPointerCapture(ev.pointerId);
    const d = { kind, id, mode, startX: ev.clientX, start, end, dx: 0 };
    dragRef.current = d; setDrag(d);
  };
  const onMove = (ev: React.PointerEvent) => {
    if (!dragRef.current) return;
    dragRef.current = { ...dragRef.current, dx: ev.clientX - dragRef.current.startX };
    setDrag(dragRef.current);
  };
  const onUp = (name: string) => {
    const d = dragRef.current; dragRef.current = null; setDrag(null);
    if (!d) return;
    const b = bar(d.start, d.end, d, d.id);
    if (b.s === d.start && b.e === d.end) return;
    setPending({ kind: d.kind, id: d.id, name, start: b.s, end: b.e, oldStart: d.start, oldEnd: d.end });
  };

  const apply = async () => {
    if (!pending) return;
    const p = pending; setPending(null);
    if (p.kind === 'site') {
      const { error } = await supabase.from('construction_sites').update({ planned_start_date: p.start, planned_end_date: p.end }).eq('id', p.id);
      if (error) return toast({ title: 'Spostamento non riuscito', description: error.message, variant: 'destructive' });
      toast({ title: 'Cantiere spostato', description: `${p.name}: ${it(p.start)} – ${it(p.end)}` });
      onChanged(); qc.invalidateQueries();
    } else {
      const next = cascadePhases(phases.map((x) => (x.id === p.id ? { ...x, start_date: p.start, end_date: p.end } : x)));
      const changed = next.filter((n) => { const o = phases.find((x) => x.id === n.id)!; return o.start_date !== n.start_date || o.end_date !== n.end_date; });
      for (const c of changed) await supabase.from('site_phases').update({ start_date: c.start_date, end_date: c.end_date }).eq('id', c.id);
      toast({ title: 'Fase aggiornata', description: changed.length > 1 ? `Slittate anche ${changed.length - 1} fasi successive` : undefined });
      qc.invalidateQueries({ queryKey: ['site-phases'] });
    }
    return undefined;
};

  const addPhase = async () => {
    if (!newPhase?.name.trim()) return;
    const site = rows.find((r) => r.s.id === newPhase.siteId);
    const list = phases.filter((p) => p.site_id === newPhase.siteId);
    const last = list[list.length - 1];
    const start = last ? addDays(last.end_date, 1) : site?.start ?? today;
    const len = Math.max(1, Number(newPhase.days) || 1);
    const { error } = await supabase.from('site_phases').insert({ site_id: newPhase.siteId, name: newPhase.name.trim(), start_date: start, end_date: addDays(start, len - 1), depends_on: last?.id ?? null, sort: list.length });
    if (error) return toast({ title: 'Fase non salvata', description: error.message, variant: 'destructive' });
    setNewPhase(null); qc.invalidateQueries({ queryKey: ['site-phases'] });
    return undefined;
};
  const delPhase = async (id: string) => { await supabase.from('site_phases').delete().eq('id', id); qc.invalidateQueries({ queryKey: ['site-phases'] }); };

  const progress = (start: string, end: string) => {
    if (today < start) return 0; if (today > end) return 100;
    return Math.round(((diffDays(start, today) + 1) / (diffDays(start, end) + 1)) * 100);
  };

  const exportPdf = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(14); doc.text('Kalēa – Cronoprogramma lavori', 14, 15);
    doc.setFontSize(9); doc.text(`Aggiornato al ${it(today)}`, 14, 21);
    const body: any[] = [];
    rows.forEach(({ s, start, end }) => {
      const crewsTxt = assignments.filter((a) => a.site_id === s.id).map((a) => crewName(a.crew_id)).filter(Boolean).join(', ');
      body.push([{ content: s.project_name || 'Cantiere', styles: { fontStyle: 'bold' } }, s.city || '', it(start), it(end), crewsTxt]);
      phases.filter((p) => p.site_id === s.id).forEach((p) => body.push([`   · ${p.name}`, '', it(p.start_date), it(p.end_date), '']));
    });
    autoTable(doc, { startY: 26, head: [['Cantiere / fase', 'Località', 'Inizio', 'Fine', 'Squadra']], body, styles: { fontSize: 9 }, headStyles: { fillColor: [51, 51, 51] } });
    doc.save(`cronoprogramma-${today}.pdf`);
  };

  const step = scale === 'giorni' ? 14 : scale === 'settimane' ? 30 : 90;
  const todayLeft = diffDays(from, today) * px;

  return (
    <div className="bg-white border rounded-md">
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 border-b">
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" onClick={() => setFrom(addDays(from, -step))} aria-label="Indietro"><ChevronLeft className="w-4 h-4" /></Button>
          <Button size="sm" variant="outline" onClick={() => setFrom(addDays(today, -7))}>Oggi</Button>
          <Button size="icon" variant="ghost" onClick={() => setFrom(addDays(from, step))} aria-label="Avanti"><ChevronRight className="w-4 h-4" /></Button>
          {(Object.keys(SCALES) as (keyof typeof SCALES)[]).map((k) => (
            <button key={k} onClick={() => setScale(k)} className={`px-2.5 py-1 text-xs font-semibold rounded-[0.25rem] capitalize ${scale === k ? 'bg-foreground text-background' : 'hover:bg-muted'}`}>{k}</button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>Trascina una barra per spostarla, il bordo destro per cambiarne la durata</span>
          <Button size="sm" variant="outline" onClick={exportPdf}><FileDown className="w-4 h-4 mr-1" />PDF</Button>
        </div>
      </div>

      <div className="flex">
        <div className="w-56 shrink-0 border-r">
          <div className="h-10 border-b px-2 flex items-end pb-1 text-xs font-semibold">Cantiere</div>
          {rows.map(({ s }) => (
            <div key={s.id}>
              <div className="h-10 px-2 flex items-center gap-1 border-b text-sm">
                {conflictSites.has(s.id) && <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" aria-label="Conflitto squadra" />}
                <span className="truncate font-medium" title={s.project_name}>{s.project_name}</span>
                <button className="ml-auto text-muted-foreground hover:text-foreground" title="Aggiungi fase" onClick={() => setNewPhase({ siteId: s.id, name: '', days: '2' })}><Plus className="w-3.5 h-3.5" /></button>
              </div>
              {phases.filter((p) => p.site_id === s.id).map((p) => (
                <div key={p.id} className="h-8 pl-5 pr-2 flex items-center border-b text-xs text-muted-foreground group">
                  <span className="truncate">{p.name}</span>
                  <button className="ml-auto opacity-0 group-hover:opacity-100" onClick={() => delPhase(p.id)} aria-label="Elimina fase"><Trash2 className="w-3 h-3" /></button>
                </div>
              ))}
              {newPhase?.siteId === s.id && (
                <div className="p-1.5 border-b flex gap-1">
                  <Input autoFocus className="h-7 text-xs" placeholder="Fase (es. Posa)" value={newPhase!.name} onChange={(e) => setNewPhase({ ...newPhase!, name: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && addPhase()} />
                  <Input className="h-7 text-xs w-12" type="number" min={1} title="Giorni" value={newPhase!.days} onChange={(e) => setNewPhase({ ...newPhase!, days: e.target.value })} />
                  <Button size="sm" className="h-7 px-2" onClick={addPhase}>OK</Button>
                </div>
              )}
            </div>
          ))}
          {rows.length === 0 && <div className="p-4 text-sm text-muted-foreground">Nessun cantiere in questo periodo.</div>}
        </div>

        <div className="overflow-x-auto flex-1" onPointerMove={onMove}>
          <div className="relative" style={{ width: span * px }}>
            <div className="flex h-10 border-b">
              {days.map((d) => (
                <div key={d} style={{ width: px }} title={holidayName(d) || (isSunday(d) ? SUNDAY_LABEL : undefined)} className={`shrink-0 text-[10px] text-center border-r leading-tight pt-1 ${holidayName(d) ? 'bg-red-100 text-red-700' : isSunday(d) ? 'bg-amber-100 text-amber-800' : isOff(d) ? 'bg-muted/60' : ''}`}>
                  {(scale === 'giorni' || d.endsWith('-01') || (scale === 'settimane' && new Date(`${d}T12:00:00Z`).getUTCDay() === 1)) && (
                    <>{scale !== 'mesi' && <div>{d.slice(8)}</div>}<div className="text-muted-foreground">{d.endsWith('-01') || scale === 'giorni' ? d.slice(5, 7) : ''}</div></>
                  )}
                </div>
              ))}
            </div>
            <div className="absolute top-0 bottom-0 flex pointer-events-none" aria-hidden>
              {days.map((d) => <div key={d} style={{ width: px }} className={`shrink-0 ${holidayName(d) ? 'bg-red-50' : isSunday(d) ? 'bg-amber-50' : isOff(d) ? 'bg-muted/40' : ''}`} />)}
            </div>
            {todayLeft >= 0 && todayLeft <= span * px && <div className="absolute top-0 bottom-0 w-px bg-red-500 pointer-events-none" style={{ left: todayLeft + px / 2 }} />}

            {rows.map(({ s, start, end }) => {
              const b = bar(start, end, drag, s.id);
              const conflict = conflictSites.has(s.id);
              const pct = progress(start, end);
              const crewsTxt = assignments.filter((a) => a.site_id === s.id).map((a) => crewName(a.crew_id)).filter(Boolean).join(', ');
              return (
                <div key={s.id}>
                  <div className="h-10 border-b relative">
                    <div
                      className={`absolute top-1.5 h-7 rounded-md text-[11px] text-white flex items-center px-2 select-none cursor-grab active:cursor-grabbing overflow-hidden ${conflict ? 'bg-red-600' : 'bg-foreground'}`}
                      style={{ left: b.left, width: b.width, touchAction: 'none' }}
                      title={`${s.project_name}: ${it(b.s)} – ${it(b.e)}${crewsTxt ? ' · ' + crewsTxt : ''}${conflict ? ' · squadra già occupata altrove' : ''}`}
                      onPointerDown={(e) => onDown(e, 'site', s.id, 'move', start, end)}
                      onPointerUp={() => onUp(s.project_name)}
                    >
                      <div className="absolute inset-y-0 left-0 bg-white/20" style={{ width: `${pct}%` }} />
                      <span className="relative truncate">{s.project_name}{crewsTxt ? ` · ${crewsTxt}` : ''} · {pct}%</span>
                      <div className="absolute right-0 inset-y-0 w-2 cursor-ew-resize bg-white/30" onPointerDown={(e) => onDown(e, 'site', s.id, 'resize', start, end)} onPointerUp={() => onUp(s.project_name)} />
                    </div>
                  </div>
                  {phases.filter((p) => p.site_id === s.id).map((p) => {
                    const pb = bar(p.start_date, p.end_date, drag, p.id);
                    return (
                      <div key={p.id} className="h-8 border-b relative">
                        <div className="absolute top-1.5 h-5 rounded-[0.25rem] bg-amber-500/80 text-[10px] text-white px-1.5 flex items-center select-none cursor-grab overflow-hidden"
                          style={{ left: pb.left, width: pb.width, touchAction: 'none' }} title={`${p.name}: ${it(pb.s)} – ${it(pb.e)}`}
                          onPointerDown={(e) => onDown(e, 'phase', p.id, 'move', p.start_date, p.end_date)} onPointerUp={() => onUp(p.name)}>
                          <span className="truncate">{p.name}</span>
                          <div className="absolute right-0 inset-y-0 w-1.5 cursor-ew-resize bg-white/40" onPointerDown={(e) => onDown(e, 'phase', p.id, 'resize', p.start_date, p.end_date)} onPointerUp={() => onUp(p.name)} />
                        </div>
                      </div>
                    );
                  })}
                  {newPhase?.siteId === s.id && <div className="h-10 border-b" />}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{pending?.kind === 'site' ? 'Spostare il cantiere?' : 'Spostare la fase?'}</AlertDialogTitle>
            <AlertDialogDescription>
              {pending && <>{pending.name}: dal {it(pending.oldStart)}–{it(pending.oldEnd)} al <b>{it(pending.start)}–{it(pending.end)}</b>.
                {pending.kind === 'site' ? ' Le date si aggiornano anche su squadre, calendari e app operai.' : ' Le fasi successive slittano di conseguenza.'}</>}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annulla</AlertDialogCancel>
            <AlertDialogAction onClick={apply}>Conferma</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
