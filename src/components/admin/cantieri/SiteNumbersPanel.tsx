import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSitesFinancials } from '@/hooks/useSitesFinancials';
import { fmtEur } from '@/lib/finance';
import { Card, CardContent } from '@/components/ui/card';
import { fetchAllRows } from '@/lib/fetchAllRows';
import { quotePlanned } from '@/lib/quotePlanned';
import { DEFAULT_CREW_SETTINGS } from '@/lib/crewCosts';

/** Scheda Numeri: Previsto (dal preventivo) e Reale (fonte unica). */
const SiteNumbersPanel = ({ siteId, quoteId }: { siteId: string; quoteId?: string | null }) => {
  const { data } = useSitesFinancials();
  const f = data?.get(siteId);
  // Previsto = formula unica del preventivo (quotePlanned), la stessa di Profittabilità e Vendite.
  const { data: planned } = useQuery({
    queryKey: ['site-numbers-quote', quoteId],
    enabled: !!quoteId,
    queryFn: async () => {
      const { data: q } = await supabase.from('quotes').select('id, total_amount, vat_amount, vat_rate, quote_data').eq('id', quoteId!).maybeSingle();
      if (!q) return null;
      const needsCatalog = !(q as any).quote_data?.contabilita?.snapshot;
      const [products, settings] = needsCatalog
        ? await Promise.all([
            fetchAllRows(supabase.from('catalog_products').select('id,list_price,supplier_discount_percentage,net_cost,purchase_price').order('id')),
            supabase.from('crew_cost_settings').select('*').limit(1).maybeSingle().then((r) => r.data),
          ])
        : [[], null];
      const p = quotePlanned(q, products as any[], { ...DEFAULT_CREW_SETTINGS, ...(settings || {}) });
      const gross = Number((q as any).total_amount || 0);
      return { ...p, gross, vat: Math.round((gross - p.sold) * 100) / 100 };
    },
  });
  const plannedSold = planned?.sold ?? null;
  const plannedGross = planned?.gross ?? null;
  const plannedLabor = planned?.labor ?? null;
  const plannedCost = planned?.cost ?? null;
  const plannedMat = planned?.materialsAndOther ?? null;
  const plannedMargin = planned?.profit ?? null;
  const rows: [string, number | null | undefined, number | undefined][] = [
    ['Venduto netto', plannedSold, f?.sold],
    ['IVA', planned?.vat ?? null, f?.soldVat],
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
        <span>Margine %</span><span className="text-right text-muted-foreground">{planned ? `${planned.marginPct.toFixed(1)}%` : '—'}</span>
        <span className="text-right font-bold">{f ? `${f.marginPct.toFixed(1)}%` : '…'}</span>
      </div>
    </CardContent></Card>
  );
};
export default SiteNumbersPanel;
