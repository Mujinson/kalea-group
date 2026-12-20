import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from '@/lib/router-compat';
import GlobeGL from 'react-globe.gl';
import { supabase } from '@/integrations/supabase/client';
import { fetchAllRows } from '@/lib/fetchAllRows';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Visit = { id: string; session_id: string; path: string; referrer_host: string | null; country: string | null; city: string | null; lat: number | null; lng: number | null; device: string | null; created_at: string };

const RANGES: Record<string, { label: string; hours: number }> = {
  '1': { label: 'Ultime 24 ore', hours: 24 },
  '7': { label: 'Ultimi 7 giorni', hours: 24 * 7 },
  '30': { label: 'Ultimi 30 giorni', hours: 24 * 30 },
};

function Globe({ markers }: { markers: { location: [number, number]; size: number }[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const globeRef = useRef<any>(null);
  const [w, setW] = useState(480);
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.min(el.offsetWidth, 760)));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const points = markers.map((m) => ({ lat: m.location[0], lng: m.location[1], r: m.size }));
  return (
    <div ref={wrap} className="w-full flex justify-center cursor-grab active:cursor-grabbing">
      <GlobeGL
        ref={globeRef}
        width={w}
        height={w}
        backgroundColor="rgba(0,0,0,0)"
        globeImageUrl="https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
        bumpImageUrl="https://unpkg.com/three-globe/example/img/earth-topology.png"
        atmosphereColor="#d4ad73"
        pointsData={points}
        pointColor={() => '#f5c26b'}
        pointAltitude={0.02}
        pointRadius={(d: any) => 0.4 + d.r * 10}
        onGlobeReady={() => {
          const g = globeRef.current; if (!g) return;
          g.pointOfView({ lat: 45, lng: 10, altitude: 2.2 });
          const c = g.controls(); c.autoRotate = true; c.autoRotateSpeed = 0.4; c.enableZoom = true;
        }}
      />
    </div>
  );
}

function Panel({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3"><h3 className="text-sm font-semibold">{title}</h3>{aside}</div>
      {children}
    </div>
  );
}

function TopList({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = rows[0]?.[1] || 1;
  return (
    <Panel title={title}>
      <div className="space-y-2.5">
        {rows.length === 0 && <p className="text-xs text-muted-foreground">Nessun dato</p>}
        {rows.map(([k, v]) => (
          <div key={k}>
            <p className="text-xs truncate">{k}</p>
            <div className="flex items-center gap-2 mt-1">
              <div className="h-1.5 rounded-full bg-gradient-to-r from-primary to-primary/50" style={{ width: `${Math.max(6, (v / max) * 85)}%` }} />
              <span className="text-[11px] text-muted-foreground tabular-nums">{v}</span>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

const top = (items: (string | null)[], n = 8): [string, number][] => {
  const m = new Map<string, number>();
  items.forEach((i) => { const k = i || 'Sconosciuto'; m.set(k, (m.get(k) ?? 0) + 1); });
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
};

export default function AdminVisitatori() {
  const [params, setParams] = useSearchParams();
  const range = RANGES[params.get('r') ?? '7'] ? params.get('r') ?? '7' : '7';
  const since = useMemo(() => new Date(Date.now() - RANGES[range]!.hours * 3600_000).toISOString(), [range]);

  const { data: visits = [], isLoading, error } = useQuery({
    queryKey: ['site-visits', range],
    queryFn: () => fetchAllRows<Visit>(
      supabase.from('site_visits').select('*').gte('created_at', since).order('created_at', { ascending: false })),
    refetchInterval: 30_000,
  });

  const liveCut = Date.now() - 5 * 60_000;
  const live = visits.filter((v) => new Date(v.created_at).getTime() > liveCut);
  const liveSessions = new Set(live.map((v) => v.session_id)).size;
  const sessions = new Set(visits.map((v) => v.session_id)).size;

  const markers = useMemo(() => {
    const m = new Map<string, { location: [number, number]; n: number }>();
    visits.forEach((v) => {
      if (v.lat == null || v.lng == null) return;
      const k = `${v.lat.toFixed(1)},${v.lng.toFixed(1)}`;
      const e = m.get(k) ?? { location: [v.lat, v.lng] as [number, number], n: 0 };
      e.n++; m.set(k, e);
    });
    return [...m.values()].map((e) => ({ location: e.location, size: Math.min(0.12, 0.03 + e.n * 0.005) }));
  }, [visits]);

  const now = new Date();
  const stat = (label: string, value: number | string) => (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="text-2xl font-semibold tabular-nums mt-1">{isLoading ? '…' : value}</p>
    </div>
  );

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px] min-h-[calc(100vh-8rem)]">
      <section className="flex flex-col">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">Visitatori in diretta <span className="text-sm font-normal text-muted-foreground">{now.toLocaleString('it-IT', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span></h1>
            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary animate-pulse" />{liveSessions} online ora</span>
              <span>kalea.space</span>
            </div>
          </div>
          <Select value={range} onValueChange={(v) => setParams((p) => { p.set('r', v); return p; })}>
            <SelectTrigger className="w-44 rounded-full"><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(RANGES).map(([k, r]) => <SelectItem key={k} value={k}>{r.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        {error && <p className="text-sm text-destructive mt-2">Impossibile caricare le visite.</p>}
        <div className="flex-1 flex items-center justify-center py-4">
          <Globe markers={markers} />
        </div>
        <p className="text-xs text-muted-foreground text-center">Trascina per girare il globo · rotella per avvicinarti</p>
      </section>

      <aside className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {stat('Online ora', liveSessions)}
          {stat('Visite', sessions)}
          {stat('Pagine viste', visits.length)}
          {stat('Paesi', new Set(visits.map((v) => v.country).filter(Boolean)).size)}
        </div>
        <TopList title="Città principali" rows={top(visits.map((v) => [v.city, v.country].filter(Boolean).join(' · ') || null), 5)} />
        <TopList title="Pagine più viste" rows={top(visits.map((v) => v.path), 5)} />
        <TopList title="Provenienza" rows={top(visits.map((v) => v.referrer_host ?? 'Diretto'), 5)} />
        <TopList title="Dispositivi" rows={top(visits.map((v) => v.device), 3)} />
        <Panel title="Attività recente" aside={<span className="text-[11px] rounded-[0.25rem] bg-muted px-1.5 py-0.5">live</span>}>
          <div className="space-y-2.5 max-h-80 overflow-auto">
            {visits.slice(0, 25).map((v) => (
              <div key={v.id} className="flex gap-2 text-xs">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium truncate">{v.path}</p>
                  <p className="text-muted-foreground truncate">{[v.city, v.country].filter(Boolean).join(', ') || 'Posizione sconosciuta'} · {new Date(v.created_at).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            ))}
            {!isLoading && visits.length === 0 && <p className="text-xs text-muted-foreground">Ancora nessuna visita nel periodo.</p>}
          </div>
        </Panel>
      </aside>
    </div>
  );
}
