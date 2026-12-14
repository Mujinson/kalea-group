import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { fmtEur } from '@/lib/finance';

/** Fatture del cantiere (solo registrate: l'emissione avviene nel programma esterno). */
const Row = ({ inv, who }: { inv: any; who?: string }) => {
  const total = Number(inv.total || 0);
  const paid = Math.min(Number(inv.paid_amount || 0), total);
  const left = Math.max(0, total - paid);
  return (
    <div className="flex flex-col gap-1 border-b last:border-0 py-3 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <p className="font-medium text-sm">{inv.invoice_number || 'Senza numero'}{who ? ` · ${who}` : ''}</p>
        <p className="text-xs text-muted-foreground">{inv.invoice_date || '—'}{inv.due_date ? ` · scade ${inv.due_date}` : ''}</p>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <span className="font-semibold">{fmtEur(total)}</span>
        <Badge variant="outline" className={left <= 0.01 ? 'text-emerald-700 border-emerald-300' : 'text-amber-700 border-amber-300'}>
          {left <= 0.01 ? 'Pagata' : `Da pagare ${fmtEur(left)}`}
        </Badge>
      </div>
    </div>
  );
};

const SiteInvoicesPanel = ({ siteId }: { siteId: string }) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['site-invoices', siteId],
    queryFn: async () => {
      const [c, s] = await Promise.all([
        supabase.from('customer_invoices').select('id, invoice_number, invoice_date, due_date, total, paid_amount, status').eq('site_id', siteId).order('invoice_date'),
        supabase.from('supplier_invoices').select('id, invoice_number, invoice_date, due_date, total, paid_amount, status, suppliers(name)').eq('site_id', siteId).order('invoice_date'),
      ]);
      if (c.error) throw c.error;
      return { customer: c.data || [], supplier: s.error ? [] : (s.data || []) };
    },
  });
  if (error) return <p className="text-sm text-red-600">Impossibile caricare le fatture.</p>;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="bg-white"><CardHeader className="pb-2"><CardTitle className="text-base">Fatture al cliente</CardTitle></CardHeader>
        <CardContent>{isLoading ? '…' : data!.customer.length ? data!.customer.map((i: any) => <Row key={i.id} inv={i} />) : <p className="text-sm text-muted-foreground">Nessuna fattura registrata.</p>}</CardContent></Card>
      <Card className="bg-white"><CardHeader className="pb-2"><CardTitle className="text-base">Fatture fornitori</CardTitle></CardHeader>
        <CardContent>{isLoading ? '…' : data!.supplier.length ? data!.supplier.map((i: any) => <Row key={i.id} inv={i} who={i.suppliers?.name} />) : <p className="text-sm text-muted-foreground">Nessuna fattura fornitore.</p>}</CardContent></Card>
    </div>
  );
};
export default SiteInvoicesPanel;
