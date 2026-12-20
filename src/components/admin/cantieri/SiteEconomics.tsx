import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { invokeApi } from "@/lib/appApi";
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { fmtEur } from '@/lib/finance';
import { Loader2, Route, TrendingUp } from 'lucide-react';
import { fetchAllRows } from '@/lib/fetchAllRows';
import {
  computeSiteEconomics,
  NORMAL_DAILY_RATE,
  OUTCOME_META,
  resolveIsTravel,
  resolveSiteTotalAmount,
  TRAVEL_DAILY_RATE,
  type AttendanceOverrideRow,
  type TravelMode,
} from '@/lib/siteEconomics';
import { DEFAULT_CREW_SETTINGS } from '@/lib/crewCosts';
import { SiteAttendancePanel } from './SiteAttendancePanel';
import { toast } from 'sonner';
import { loadSiteRates } from '@/lib/siteFinancials';
import { useState, type ReactNode } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';

export const marginColor = (pct: number) => (pct >= 20 ? 'bg-green-500' : pct >= 0 ? 'bg-amber-500' : 'bg-red-500');

function addDaysIso(iso: string, delta: number): string {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export function SiteEconomics({ siteId, budget, materialsDetails, expensesDetails }: { siteId: string; budget?: number | null; materialsDetails?: ReactNode; expensesDetails?: ReactNode }) {
  const [detail, setDetail] = useState<"materials" | "costs" | null>(null);
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ['site-economics', siteId],
    queryFn: async () => {
      const [siteRes, matRes, expRes, workersRes, settingsRes, ovRes] = await Promise.all([
        supabase
          .from('construction_sites')
          .select('sale_id,quote_id,address,city,province,postal_code,country,latitude,longitude,start_date,end_date,planned_start_date,planned_end_date,created_at,travel_mode,budget_amount,contract_amount,route_km_one_way,route_toll_one_way,route_calculated_at,materials_vat_rate')
          .eq('id', siteId)
          .maybeSingle(),
        supabase.from('site_materials').select('total_cost,quantity,unit_cost').eq('site_id', siteId),
        supabase.from('site_expenses').select('amount,notes,expense_type').eq('site_id', siteId),
        supabase.from('workers').select('id,user_id,first_name,last_name,hourly_cost'),
        supabase.from('crew_cost_settings').select('origin,trasferta_km,fuel_l_100km,fuel_price,toll_eur_km').limit(1).maybeSingle(),
        supabase.from('site_attendance_overrides').select('worker_id,work_date,decision,note,overnight_stay').eq('site_id', siteId),
      ]);
      if (siteRes.error) throw siteRes.error;
      if (matRes.error) throw matRes.error;
      if (expRes.error) throw expRes.error;
      if (workersRes.error) throw workersRes.error;
      if (ovRes.error) throw ovRes.error;

      const site = siteRes.data;
      const [quoteRes, saleRes] = await Promise.all([
        site?.quote_id
          ? supabase.from('quotes').select('total_amount,vat_rate').eq('id', site.quote_id).maybeSingle()
          : Promise.resolve({ data: null }),
        site?.sale_id
          ? supabase.from('sales').select('total_amount,sale_price').eq('id', site.sale_id).maybeSingle()
          : Promise.resolve({ data: null }),
      ]);
      const todayIso = new Date().toISOString().slice(0, 10);
      const candidateStarts = [site?.start_date, site?.planned_start_date, site?.created_at?.slice(0, 10)].filter(Boolean) as string[];
      const earliest = candidateStarts.length > 0 ? (candidateStarts.sort()[0] ?? todayIso) : addDaysIso(todayIso, -180);
      const fromDate = addDaysIso(earliest, -30);
      const candidateEnds = [site?.end_date, site?.planned_end_date, todayIso].filter(Boolean) as string[];
      const latest = candidateEnds.sort().slice(-1)[0] || todayIso;
      const toDate = addDaysIso(latest, 14);

      const timeEntries = await fetchAllRows(
        supabase
          .from('worker_time_entries')
          .select('id,user_id,worker_id,event_type,event_at,event_date,latitude,longitude,accuracy_m,site_id,distance_from_site_m,is_at_site,notes')
          .gte('event_date', fromDate)
          .lte('event_date', toDate)
          .order('event_date', { ascending: false })
          .order('event_at', { ascending: true })
      );

      const revenue = resolveSiteTotalAmount(
        { contract_amount: (site as any)?.contract_amount, budget_amount: site?.budget_amount },
        quoteRes.data as any,
        saleRes.data as any
      );

      const travelMode = ((site as any)?.travel_mode || 'auto') as TravelMode;
      const thresholdKm = Number(settingsRes.data?.trasferta_km || 150);
      const siteCoords = { lat: site?.latitude ?? null, lng: site?.longitude ?? null };
      const { isTravel, distanceFromOriginKm } = resolveIsTravel(travelMode, siteCoords, thresholdKm);
      const destination = [site?.address, site?.postal_code, site?.city, site?.province, site?.country]
        .filter((v) => v && String(v).trim().length > 0)
        .join(', ');

      const rates = await loadSiteRates();
      const economics = computeSiteEconomics({
        siteId,
        rates,
        revenue,
        revenueVatRate: (() => { const r = Number(quoteRes.data?.vat_rate ?? 0.22); return r > 0 && r <= 1 ? r * 100 : r; })(),
        materialsVatRate: Number(site?.materials_vat_rate ?? 0),
        materials: (matRes.data || []) as any[],
        expenses: (expRes.data || []) as any[],
        timeEntries: timeEntries as any[],
        workers: (workersRes.data || []) as any[],
        siteCoords,
        overrides: (ovRes.data || []) as AttendanceOverrideRow[],
        isTravel,
        route: {
          kmOneWay: (site as any)?.route_km_one_way,
          tollOneWay: (site as any)?.route_toll_one_way,
        },
        travelSettings: settingsRes.data
          ? {
              fuel_l_100km: settingsRes.data.fuel_l_100km,
              fuel_price: settingsRes.data.fuel_price,
              toll_eur_km: settingsRes.data.toll_eur_km,
            }
          : null,
      });

      return {
        economics,
        travelMode,
        isTravel,
        distanceFromOriginKm,
        origin: settingsRes.data?.origin || DEFAULT_CREW_SETTINGS.origin,
        tollEurKm: Number(settingsRes.data?.toll_eur_km ?? DEFAULT_CREW_SETTINGS.toll_eur_km),
        destination,
        vatRate: (() => { const r = Number((quoteRes.data as any)?.vat_rate ?? 0.22) || 0; return r > 0 && r <= 1 ? Math.round(r * 10000) / 100 : r; })(), // quotes store 0.22
        materialsVatRate: Number(site?.materials_vat_rate ?? 0),
        contractAmount: (site as any)?.contract_amount ?? null,
        hasSiteCoords: site?.latitude != null && site?.longitude != null,
      };
    },
  });

  const updateTravelMode = useMutation({
    mutationFn: async (mode: TravelMode) => {
      const { error } = await supabase
        .from('construction_sites')
        .update({ travel_mode: mode })
        .eq('id', siteId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['site-economics', siteId] }); qc.invalidateQueries({ queryKey: ['cantieri-marginalita'] }); qc.invalidateQueries({ queryKey: ['admin-margini'] }); qc.invalidateQueries({ queryKey: ['sites-financials'] });
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Errore aggiornamento trasferta');
    },
  });

  const [editingTotal, setEditingTotal] = useState(false);
  const [totalDraft, setTotalDraft] = useState('');
  const updateContract = useMutation({
    mutationFn: async (value: number | null) => {
      const { error } = await supabase.from('construction_sites').update({ contract_amount: value } as any).eq('id', siteId);
      if (error) throw error;
    },
    onSuccess: () => {
      setEditingTotal(false);
      qc.invalidateQueries({ queryKey: ['site-economics', siteId] }); qc.invalidateQueries({ queryKey: ['cantieri-marginalita'] }); qc.invalidateQueries({ queryKey: ['admin-margini'] }); qc.invalidateQueries({ queryKey: ['sites-financials'] });
      toast.success('Prezzo finale aggiornato');
    },
    onError: (err: any) => toast.error(err?.message || 'Errore salvataggio prezzo'),
  });

  const calcRoute = useMutation({
    mutationFn: async () => {
      if (!data?.destination || data.destination.length < 3) {
        throw new Error('Inserisci prima l’indirizzo o la città del cantiere.');
      }
      const { data: res, error } = await invokeApi('route-cost', {
        body: {
          origin: data.origin,
          destination: data.destination,
          tollEurKm: data.tollEurKm,
        },
      });
      if (error) throw error;
      if ((res as any)?.error) throw new Error((res as any).error);
      const kmOneWay = Number((res as any)?.kmOneWay);
      const tollOneWay = Number((res as any)?.tollOneWay || 0);
      if (!Number.isFinite(kmOneWay) || kmOneWay <= 0) {
        throw new Error('Percorso non trovato per questo indirizzo.');
      }
      const { error: upErr } = await supabase
        .from('construction_sites')
        .update({
          route_km_one_way: kmOneWay,
          route_toll_one_way: tollOneWay,
          route_calculated_at: new Date().toISOString(),
        } as any)
        .eq('id', siteId);
      if (upErr) throw upErr;
      return { kmOneWay, tollOneWay };
    },
    onSuccess: ({ kmOneWay, tollOneWay }) => {
      toast.success(`Percorso salvato: ${kmOneWay} km · Telepass ${fmtEur(tollOneWay)} (sola andata)`);
      qc.invalidateQueries({ queryKey: ['site-economics', siteId] }); qc.invalidateQueries({ queryKey: ['cantieri-marginalita'] }); qc.invalidateQueries({ queryKey: ['admin-margini'] }); qc.invalidateQueries({ queryKey: ['sites-financials'] });
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Errore calcolo percorso');
    },
  });

  const eco = data?.economics;
  const revenue = eco?.revenue ?? 0;
  const totalCost = eco?.totalCost ?? 0;
  const margin = eco?.margin ?? 0;
  const marginPct = eco?.marginPct ?? 0;
  const outcome = eco?.outcome ?? 'pari';
  const ratio = revenue > 0 ? Math.min(100, (totalCost / revenue) * 100) : 0;
  const budgetVal = eco?.netRevenue ?? 0;
  const travelMode = data?.travelMode ?? 'auto';
  const isTravel = data?.isTravel ?? false;
  const activeDailyRate = isTravel ? TRAVEL_DAILY_RATE : NORMAL_DAILY_RATE;
  const vatRate = data?.vatRate ?? 22;
  const netRevenue = eco?.netRevenue ?? 0;
  const vatAmount = Math.round((revenue - netRevenue) * 100) / 100;
  const netProfit = eco?.netProfit ?? 0;
  const netProfitPct = netRevenue > 0 ? (netProfit / netRevenue) * 100 : 0;
  const netOutcome = Math.abs(netProfit) < 1 ? 'pari' : netProfit > 0 ? 'utile' : 'perdita';
  const saveTotal = () => {
    const v = Number(totalDraft.replace(/\./g, '').replace(',', '.'));
    if (!Number.isFinite(v) || v < 0) return toast.error('Importo non valido');
    updateContract.mutate(v);
    return undefined;
};

  return (
    <>
    {eco && (
      <div className="rounded-2xl p-6 bg-foreground text-background">
        <p className="text-sm font-semibold tracking-wider">RIEPILOGO ECONOMICO</p>
        <p className="text-xs text-background/60 mb-4">Prezzo pattuito netto · costi reali di cantiere · utile netto</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div><p className="text-[11px] uppercase text-background/60">Prezzo netto</p><p className="text-2xl font-bold">{fmtEur(netRevenue)}</p><p className="text-[11px] text-background/60">{fmtEur(revenue)} IVA incl.</p></div>
          <Button variant="ghost" aria-label="Apri riepilogo materiali" onClick={() => setDetail("materials")} className="h-auto w-full flex flex-col items-start justify-start whitespace-normal text-left p-0 text-inherit hover:bg-muted/10 hover:text-inherit"><span className="text-[11px] uppercase opacity-60">Materiali</span><span className="text-2xl font-bold">{fmtEur(eco.materialsCost ?? 0)}</span><span className="text-[11px] opacity-60">{data?.materialsVatRate ? `IVA ${data.materialsVatRate}% inclusa · netto ${fmtEur(eco.netMaterialsCost)}` : "Senza IVA da scorporare"}</span></Button>
          <Button variant="ghost" aria-label="Apri riepilogo giornate operai e altre spese" onClick={() => setDetail("costs")} className="h-auto w-full flex flex-col items-start justify-start whitespace-normal text-left p-0 text-inherit hover:bg-muted/10 hover:text-inherit"><span className="text-[11px] uppercase opacity-60">Giornate operai e altre spese</span><span className="text-2xl font-bold">{fmtEur((eco.laborCost ?? 0) + (eco.sustainedExpenses ?? 0))}</span><span className="text-[11px] opacity-50">giornate {fmtEur(eco.laborCost ?? 0)} · altre spese {fmtEur(eco.sustainedExpenses ?? 0)}</span></Button>
          <div className="rounded-xl bg-background/10 p-3"><p className="text-[11px] uppercase text-background/60">Utile netto</p><p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-[var(--crm-success-soft)]' : 'text-[var(--crm-danger-soft)]'}`}>{fmtEur(netProfit)}</p><p className="text-[11px] text-background/60">{netProfitPct.toFixed(1)}% · IVA esclusa, prima delle imposte</p></div>
        </div>
      </div>
    )}
    <Card className="bg-white">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Economics commessa
            </CardTitle>
            {eco && <Badge className={OUTCOME_META[outcome].badgeClass}>{OUTCOME_META[outcome].label}</Badge>}
          </div>

          <div className="flex items-center gap-1 text-xs">
            <span className="text-muted-foreground mr-1 hidden sm:inline">Tariffa:</span>
            {(['auto', 'off', 'on'] as TravelMode[]).map((mode) => {
              const label =
                mode === 'auto'
                  ? `Auto (${isTravel ? '350 €' : '260 €'})`
                  : mode === 'off'
                    ? 'Normale 260 €'
                    : 'Trasferta 350 €';
              return (
                <Button
                  key={mode}
                  type="button"
                  size="sm"
                  variant={travelMode === mode ? 'default' : 'outline'}
                  className="h-6 px-2 text-[11px]"
                  disabled={updateTravelMode.isPending}
                  onClick={() => updateTravelMode.mutate(mode)}
                >
                  {label}
                </Button>
              );
            })}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Prezzo finale cliente (IVA incl.)</p>
            {editingTotal ? (
              <div className="flex items-center gap-1 mt-0.5">
                <Input autoFocus value={totalDraft} onChange={(e) => setTotalDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && saveTotal()} className="h-7 text-sm" inputMode="decimal" />
                <Button size="sm" className="h-7 px-2 text-[11px]" disabled={updateContract.isPending} onClick={saveTotal}>OK</Button>
              </div>
            ) : (
              <Button type="button" variant="link" className="h-auto p-0 text-lg font-bold text-left whitespace-normal" title="Modifica prezzo finale concordato" onClick={() => { setTotalDraft(String(revenue).replace('.', ',')); setEditingTotal(true); }}>
                {fmtEur(revenue)} <span className="text-[11px] font-normal text-primary">modifica</span>
              </Button>
            )}
            <p className="text-[11px] text-muted-foreground">Netto {fmtEur(netRevenue)} · IVA {vatRate}% {fmtEur(vatAmount)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Materiali</p>
            <Button variant="link" className="h-auto p-0 text-lg font-bold" onClick={() => setDetail("materials")}>{fmtEur(eco?.materialsCost ?? 0)}</Button>
            <p className="text-[11px] text-muted-foreground">Netto {fmtEur(eco?.netMaterialsCost ?? 0)} · IVA inclusa {fmtEur(eco?.materialsVatAmount ?? 0)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Giornate operai ({activeDailyRate} €/g tutto compreso)</p>
            <Button variant="link" className="h-auto p-0 text-lg font-bold" onClick={() => setDetail("costs")}>{fmtEur(eco?.laborCost ?? 0)}</Button>
            <p className="text-[11px] text-muted-foreground">
              {eco?.laborDaysCount ?? 0} gg · {eco?.regularHours ?? 0}h
              {(eco?.overtimeHours ?? 0) > 0 ? ` + ${eco?.overtimeHours}h str.` : ''}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Spese sostenute</p>
            <Button variant="link" className="h-auto p-0 text-lg font-bold" onClick={() => setDetail("costs")}>{fmtEur(eco?.sustainedExpenses ?? 0)}</Button>
            <p className="text-[11px] text-muted-foreground">{eco?.sustainedExpensesCount ?? 0} voci{(eco?.coveredExpensesCount ?? 0) > 0 ? ` · ${fmtEur(eco?.coveredExpenses ?? 0)} di vitto/viaggio/albergo/manodopera già nella tariffa` : ''}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Spese previste</p>
            <p className="text-lg font-bold text-slate-600">{fmtEur(eco?.plannedExpenses ?? 0)}</p>
            <p className="text-[11px] text-muted-foreground">{eco?.plannedExpensesCount ?? 0} voci PREVISTO</p>
          </div>
        </div>

        {budgetVal > 0 && (() => {
          // Consuntivo: same engine totals as above, compared with the site's net price.
          const delta = netProfit;
          const pctUsed = ((eco?.netTotalCost ?? 0) / budgetVal) * 100;
          return (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-md border p-2.5">
              <div><p className="text-xs text-muted-foreground">Consuntivo · Prezzo netto cantiere</p><p className="text-lg font-bold">{fmtEur(budgetVal)}</p></div>
              <div><p className="text-xs text-muted-foreground">Costi reali senza IVA materiali</p><p className="text-lg font-bold text-foreground">{fmtEur(eco?.netTotalCost ?? 0)}</p><p className="text-[11px] text-muted-foreground">materiali + giornate tutto compreso + altre spese sostenute</p></div>
              <div><p className="text-xs text-muted-foreground">Consumo</p><p className={`text-lg font-bold ${delta < 0 ? 'text-destructive' : 'text-emerald-600'}`}>{pctUsed.toFixed(0)}%</p></div>
              <div><p className="text-xs text-muted-foreground">Utile netto</p><p className={`text-lg font-bold ${delta < 0 ? 'text-destructive' : 'text-emerald-600'}`}>{fmtEur(delta)}</p></div>
            </div>
          );
        })()}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="rounded-md border bg-slate-50/70 p-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-muted-foreground">Utile lordo · con IVA</p>
                <p className={`text-lg font-bold ${OUTCOME_META[outcome].textClass}`}>
                  {fmtEur(margin)} <span className="text-xs font-medium">({marginPct.toFixed(1)}%)</span>
                </p>
              </div>
              <Badge className={OUTCOME_META[outcome].badgeClass}>{OUTCOME_META[outcome].label}</Badge>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">{fmtEur(revenue)} cliente − {fmtEur(eco?.totalCost ?? 0)} costi IVA inclusa</p>
          </div>

          <div className="rounded-md border bg-slate-50/70 p-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-muted-foreground">Utile netto · senza IVA</p>
                <p className={`text-lg font-bold ${OUTCOME_META[netOutcome].textClass}`}>
                  {fmtEur(netProfit)} <span className="text-xs font-medium">({netProfitPct.toFixed(1)}%)</span>
                </p>
              </div>
              <Badge className={OUTCOME_META[netOutcome].badgeClass}>{OUTCOME_META[netOutcome].label}</Badge>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">{fmtEur(netRevenue)} netto cliente − {fmtEur(eco?.netMaterialsCost ?? 0)} materiali netti − {fmtEur(eco?.laborCost ?? 0)} giornate − {fmtEur(eco?.sustainedExpenses ?? 0)} altre spese</p>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground">
          La differenza tra i due è {fmtEur(margin - netProfit)}: l'IVA che incassi dal cliente ({fmtEur(vatAmount)}) meno quella che hai già pagato sui materiali ({fmtEur(eco?.materialsVatAmount ?? 0)}). L'IVA non resta tua, la versi allo Stato.
        </p>

        <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
          <div className={`h-full ${marginColor(marginPct)}`} style={{ width: `${ratio || (revenue === 0 && totalCost > 0 ? 100 : 0)}%` }} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span>Costi sostenuti su ricavi: {revenue > 0 ? `${((totalCost / revenue) * 100).toFixed(1)}%` : '—'}</span>
          <div className="flex flex-wrap items-center gap-2">
            {eco?.routeKmOneWay != null ? (
              <span>
                {eco.routeSource === 'percorso_reale' ? 'Percorso reale' : 'Stima GPS'}: {eco.routeKmOneWay} km · Telepass {fmtEur(eco.routeTollOneWay ?? 0)}/tratta
              </span>
            ) : data?.distanceFromOriginKm != null ? (
              <span>Distanza da sede: {data.distanceFromOriginKm} km</span>
            ) : null}
            {data?.destination && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-6 px-2 text-[11px]"
                disabled={calcRoute.isPending}
                onClick={() => calcRoute.mutate()}
              >
                {calcRoute.isPending ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Route className="w-3 h-3 mr-1" />}
                {eco?.routeSource === 'percorso_reale' ? 'Aggiorna percorso' : 'Calcola percorso'}
              </Button>
            )}
          </div>
        </div>



        {eco && (
          <SiteAttendancePanel
            siteId={siteId}
            days={eco.days}
            allWorkerDays={eco.allWorkerDays}
            hasSiteCoords={data?.hasSiteCoords ?? false}
          />
        )}
      </CardContent>
    </Card>
    <Dialog open={detail !== null} onOpenChange={(open) => { if (!open) setDetail(null); }}>
      <DialogContent className="max-w-4xl max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{detail === 'materials' ? 'Riepilogo materiali' : 'Giornate operai e altre spese'}</DialogTitle>
        </DialogHeader>
        {detail === 'materials' ? (
          <div className="space-y-4">
            <p className="text-lg font-semibold">Totale materiali: {fmtEur(eco?.materialsCost ?? 0)}</p>
            <p className="text-sm text-muted-foreground">IVA {data?.materialsVatRate ?? 0}% inclusa: {fmtEur(eco?.materialsVatAmount ?? 0)} · Netto: {fmtEur(eco?.netMaterialsCost ?? 0)}</p>
            {materialsDetails}
          </div>
        ) : (
          <Tabs defaultValue="days" className="space-y-4">
            <p className="text-lg font-semibold">Totale: {fmtEur((eco?.laborCost ?? 0) + (eco?.sustainedExpenses ?? 0))}</p>
            <TabsList className="h-auto flex flex-wrap justify-start">
              <TabsTrigger value="days">Giornate operai · {fmtEur(eco?.laborCost ?? 0)}</TabsTrigger>
              <TabsTrigger value="expenses">Altre spese · {fmtEur(eco?.sustainedExpenses ?? 0)}</TabsTrigger>
            </TabsList>
            <TabsContent value="days">
              {eco && <SiteAttendancePanel siteId={siteId} days={eco.days} allWorkerDays={eco.allWorkerDays} hasSiteCoords={data?.hasSiteCoords ?? false} />}
            </TabsContent>
            <TabsContent value="expenses">{expensesDetails}</TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
}

export default SiteEconomics;
