import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import GlobeGL from 'react-globe.gl';
import { supabase } from '@/integrations/supabase/client';
import { fetchAllRows } from '@/lib/fetchAllRows';
import { CrmPageHeader } from '@/components/admin/CrmShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
    const ro = new ResizeObserver(() => setW(Math.min(el.offsetWidth, 560)));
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

function TopList({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = rows[0]?.[1] || 1;
  return (
    <Card>
      <CardHeader className="pb-2"><CardTitle className="text-base">{title}</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {rows.length === 0 && <p className="text-sm text-muted-foreground">Nessun dato</p>}
        {rows.map(([k, v]) => (
          <div key={k} className="text-sm">
            <div className="flex justify-between gap-2"><span className="truncate">{k}</span><span className="tabular-nums">{v}</span></div>
            <div className="h-1.5 rounded bg-muted mt-1"><div className="h-1.5 rounded bg-primary" style={{ width: `${(v / max) * 100}%` }} /></div>
          </div>
        ))}
      </CardContent>
    </Card>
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
  const since = useMemo(() => new Date(Date.now() - RANGES[range].hours * 3600_000).toISOString(), [range]);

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

  return (
    <div className="space-y-6">
      <CrmPageHeader title="Visitatori sito" subtitle="Da dove arrivano le persone su kalea.space e cosa guardano"
        actions={
          <Select value={range} onValueChange={(v) => setParams((p) => { p.set('r', v); return p; })}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(RANGES).map(([k, r]) => <SelectItem key={k} value={k}>{r.label}</SelectItem>)}</SelectContent>
          </Select>
        } />
      {error && <p className="text-sm text-destructive">Impossibile caricare le visite.</p>}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {[['Online ora', liveSessions], ['Visite', sessions], ['Pagine viste', visits.length], ['Paesi', new Set(visits.map((v) => v.country).filter(Boolean)).size]].map(([l, v]) => (
          <Card key={l as string}><CardContent className="p-4"><p className="text-xs text-muted-foreground">{l}</p><p className="text-2xl font-semibold tabular-nums">{isLoading ? '…' : v}</p></CardContent></Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card className="bg-foreground text-background overflow-hidden">
          <CardContent className="p-4"><Globe markers={markers} /></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Attività recente</CardTitle></CardHeader>
          <CardContent className="space-y-2 max-h-[520px] overflow-auto">
            {visits.slice(0, 40).map((v) => (
              <div key={v.id} className="text-sm border-b pb-2 last:border-0">
                <div className="flex justify-between gap-2"><span className="font-medium truncate">{v.path}</span>
                  <span className="text-xs text-muted-foreground shrink-0">{new Date(v.created_at).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span></div>
                <div className="text-xs text-muted-foreground">{[v.city, v.country].filter(Boolean).join(', ') || 'Posizione sconosciuta'} · {v.device ?? '—'}{v.referrer_host ? ` · da ${v.referrer_host}` : ''}</div>
              </div>
            ))}
            {!isLoading && visits.length === 0 && <p className="text-sm text-muted-foreground">Ancora nessuna visita registrata nel periodo.</p>}
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <TopList title="Pagine più viste" rows={top(visits.map((v) => v.path))} />
        <TopList title="Paesi" rows={top(visits.map((v) => v.country))} />
        <TopList title="Città" rows={top(visits.map((v) => v.city))} />
        <TopList title="Provenienza" rows={top(visits.map((v) => v.referrer_host ?? 'Diretto'))} />
      </div>
    </div>
  );
}
