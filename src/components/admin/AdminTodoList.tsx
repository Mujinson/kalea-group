import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from '@/lib/router-compat';
import { supabase } from '@/integrations/supabase/client';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertTriangle, ListTodo } from 'lucide-react';
import { toast } from 'sonner';

type Item = { key: string; title: string; detail?: string; link?: string; urgent: boolean; todoId?: string };
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date());
const it = (d: string) => d.split('-').reverse().join('/');
const eur = (n: number) => n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
const custName = (c: any) => c?.company_name || [c?.first_name, c?.last_name].filter(Boolean).join(' ') || 'Cliente';

/** Cose da fare in homepage: promemoria salvati (es. mail anticipo) + urgenze ricavate dai dati. */
export default function AdminTodoList() {
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin-todos'],
    queryFn: async (): Promise<Item[]> => {
      const db = supabase as any; const t = today();
      const [todos, inv, sup, off] = await Promise.all([
        db.from('admin_todos').select('*').is('done_at', null).order('due_date'),
        db.from('customer_invoices').select('id, invoice_number, due_date, total, paid_amount, status, customers(company_name, first_name, last_name)')
          .lt('due_date', t).not('status', 'in', '(pagata,annullata,bozza)'),
        db.from('supplier_invoices').select('id, invoice_number, due_date, total, paid_amount, status').lt('due_date', t).neq('status', 'pagata'),
        db.from('time_off_requests').select('id, start_date, kind').eq('status', 'pending'),
      ]);
      const out: Item[] = [];
      (todos.data || []).forEach((r: any) => out.push({ key: `t:${r.id}`, todoId: r.id, title: r.title, detail: r.detail, link: r.link, urgent: true }));
      (inv.data || []).forEach((r: any) => out.push({ key: `ci:${r.id}`, urgent: true, link: '/admin/fatturazione',
        title: `Sollecita pagamento fattura ${r.invoice_number || ''} · ${custName(r.customers)}`,
        detail: `Scaduta il ${it(r.due_date)} · da incassare ${eur(Number(r.total || 0) - Number(r.paid_amount || 0))}` }));
      (sup.data || []).forEach((r: any) => out.push({ key: `si:${r.id}`, urgent: true, link: '/admin/fornitori',
        title: `Paga fattura fornitore ${r.invoice_number || ''}`, detail: `Scaduta il ${it(r.due_date)} · ${eur(Number(r.total || 0) - Number(r.paid_amount || 0))}` }));
      (off.data || []).forEach((r: any) => out.push({ key: `to:${r.id}`, urgent: false, link: '/admin/ferie',
        title: `Approva o rifiuta richiesta ${r.kind || 'assenza'}`, detail: `Dal ${it(r.start_date)}` }));
      return out;
    },
  });

  const done = async (id: string) => {
    const { data: u } = await supabase.auth.getUser();
    const { error } = await (supabase as any).from('admin_todos').update({ done_at: new Date().toISOString(), done_by: u.user?.id }).eq('id', id);
    if (error) return toast.error(error.message);
    toast.success('Segnato come fatto');
    qc.invalidateQueries({ queryKey: ['admin-todos'] });
    return undefined;
};

  return (
    <div className="bg-white border rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <ListTodo className="w-4 h-4" /><h2 className="font-bold text-sm">Da fare</h2>
        {items.length > 0 && <span className="text-xs text-muted-foreground">({items.length})</span>}
      </div>
      {isLoading ? <p className="text-sm text-muted-foreground">Caricamento…</p>
        : items.length === 0 ? <p className="text-sm text-muted-foreground">Niente di urgente. 👍</p>
        : <ul className="divide-y">
            {items.map((i) => (
              <li key={i.key} className="flex items-start gap-3 py-2">
                {i.todoId ? <Checkbox className="mt-0.5" onCheckedChange={() => done(i.todoId!)} aria-label="Segna come fatto" />
                  : <AlertTriangle className={`w-4 h-4 mt-0.5 shrink-0 ${i.urgent ? 'text-red-600' : 'text-amber-600'}`} />}
                <div className="min-w-0">
                  {i.link ? <Link to={i.link} className="text-sm font-medium hover:underline">{i.title}</Link> : <span className="text-sm font-medium">{i.title}</span>}
                  {i.detail && <div className="text-xs text-muted-foreground">{i.detail}</div>}
                </div>
              </li>
            ))}
          </ul>}
    </div>
  );
}
