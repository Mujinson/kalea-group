import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSitesFinancials } from '@/hooks/useSitesFinancials';
import { fmtEur } from '@/lib/finance';
import { Card, CardContent } from '@/components/ui/card';

/** Scheda Numeri: Previsto (dal preventivo) e Reale (fonte unica). */
const SiteNumbersPanel = ({ siteId, quoteId }: { siteId: string; quoteId?: string | null }) => {
  const { data } = useSitesFinancials();
  const f = data?.get(siteId);
  const { data: quote } = useQuery({
    queryKey: ['site-numbers-quote', quoteId],
    enabled: !!quoteId,
    queryFn: async () => {
      const { data } = await supabase.from('quotes').select('total_amount, vat_rate, quote_data').eq('id', quoteId!).maybeSingle();
      return data as any;
    },
  });
  // Previsto = istantanea contabile salvata nel preventivo (non ricalcolata qui)
  const snap = quote?.quote_data?.contabilita?.snapshot || {};
  const n = (v: any) => (v == null || v === '' || isNaN(Number(v)) ? null : Number(v));
  const vr = n(quote?.vat_rate);
  const vatPct = vr == null ? 22 : vr > 0 && vr <= 1 ? vr * 100 : vr;
  const plannedGross = n(quote?.total_amount);
  const plannedSold = plannedGross == null ? null : Math.round((plannedGross / (1 + vatPct / 100)) * 100) / 100;
  const plannedLabor = n(snap.labor);
  const plannedCost = n(snap.total);
  const plannedMat = plannedCost != null && plannedLabor != null ? plannedCost - plannedLabor : null;
  const plannedMargin = plannedSold != null && plannedCost != null ? plannedSold - plannedCost : null;
  const rows: [string, number | null | undefined, number | undefined][] = [
    ['Venduto netto', plannedSold, f?.sold],
    ['IVA', plannedGross != null && plannedSold != null ? plannedGross - plannedSold : null, f?.soldVat],
    ['Totale ivato', plannedGross, f?.soldGross],
    ['Materiali e altri costi', plannedMat, f ? f.materials + f.otherExpenses : undefined],
    ['Manodopera', plannedLabor, f?.labor],
    ['Costi totali', plannedCost, f?.totalCost],
    ['Utile € (sul netto)', plannedMargin, f?.margin],
    ['Fatturato', null, f?.invoiced],
    ['Incassato', null, f?.collected],
    ['Da incassare', null, f?.toCollect],
  ];
  return (
    <Card className="bg-white"><CardContent className="p-0">
      <div className="grid grid-cols-3 text-xs font-semibold text-muted-foreground border-b px-4 py-2">
        <span>Voce</span><span className="text-right">Previsto</span><span className="text-right">Reale</span>
      </div>
      {rows.map(([label, p, r]) => (
        <div key={label} className="grid grid-cols-3 px-4 py-2.5 border-b last:border-0 text-sm">
          <span>{label}</span>
          <span className="text-right text-muted-foreground">{p == null ? '—' : fmtEur(p)}</span>
          <span className="text-right font-medium">{r == null ? '…' : fmtEur(r)}</span>
        </div>
      ))}
      <div className="grid grid-cols-3 px-4 py-2.5 text-sm bg-muted/30">
        <span>Margine %</span><span className="text-right text-muted-foreground">—</span>
        <span className="text-right font-bold">{f ? `${f.marginPct.toFixed(1)}%` : '…'}</span>
      </div>
    </CardContent></Card>
  );
};
export default SiteNumbersPanel;
