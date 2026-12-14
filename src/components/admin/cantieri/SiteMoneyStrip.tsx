import { useSitesFinancials } from '@/hooks/useSitesFinancials';
import { fmtEur } from '@/lib/finance';

/** Striscia in cima alla card: solo numeri della fonte unica, nessun calcolo qui. */
const SiteMoneyStrip = ({ siteId }: { siteId: string }) => {
  const { data, isLoading } = useSitesFinancials();
  const f = data?.get(siteId);
  const items = [
    { label: 'Venduto netto', value: f?.sold, sub: f ? `IVA ${fmtEur(f.soldVat)} · ivato ${fmtEur(f.soldGross)}` : '' },
    { label: 'Costi', value: f?.totalCost },
    { label: 'Utile', value: f?.margin, tone: f ? (f.margin >= 0 ? 'text-emerald-700' : 'text-red-600') : '' , sub: f ? `${f.marginPct.toFixed(1)}%` : '' },
    { label: 'Da incassare', value: f?.toCollect, sub: f ? `incassato ${fmtEur(f.collected)}` : '' },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 rounded-xl border bg-white p-2">
      {items.map((i) => (
        <div key={i.label} className="rounded-lg bg-muted/40 px-3 py-2 min-w-0">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{i.label}</p>
          <p className={`text-lg font-bold truncate ${i.tone || ''}`}>{isLoading ? '…' : fmtEur(i.value || 0)}</p>
          {i.sub && <p className="text-[11px] text-muted-foreground truncate">{i.sub}</p>}
        </div>
      ))}
    </div>
  );
};
export default SiteMoneyStrip;
