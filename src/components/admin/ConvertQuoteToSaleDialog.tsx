import { useEffect, useMemo, useState } from 'react';
import { normalizeVatRate } from '@/lib/finance';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Trash2, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

interface QuoteItem {
  id?: string;
  product_type: string;
  color?: string;
  quantity_sqm: number;
  unit_price: number;
  total_price: number;
}

interface QuoteForConvert {
  id: string;
  quote_number: string | null;
  customer_id: string | null;
  total_amount: number;
  vat_amount: number;
  vat_included: boolean;
  items: QuoteItem[];
  notes: string | null;
  site_address?: string | null;
  site_city?: string | null;
  site_province?: string | null;
  site_postal_code?: string | null;
  site_country?: string | null;
  project_name?: string | null;
  subject?: string | null;
  lead_id?: string | null;
  quote_data?: any;
}

/** Riga materiale normalizzata dal payload del preventivo */
interface MatLine {
  name: string;
  quantity: number;
  unit: string;
  unit_cost: number;
  product_code?: string | null;
  catalog_id?: string | null;
}

/** Estrae le righe materiale dal payload items/quote_data del preventivo. */
export const extractMaterialLines = (quote: QuoteForConvert): MatLine[] => {
  const items: any[] = Array.isArray(quote.items) ? quote.items : [];
  const qd = quote.quote_data || {};
  const prodCode: string | null = qd?.prodotto?.id || null;
  const costoMatMq = Number(qd?.calc?.costoMatMq) || 0;
  const out: MatLine[] = [];

  for (const it of items) {
    const type = String(it?.type || '');
    if (type === 'prodotto') {
      const unitCost = costoMatMq || Number(it.prezzo_mq) || 0;
      const tonalita: any[] = Array.isArray(it.tonalita) ? it.tonalita : [];
      if (tonalita.length > 0) {
        for (const t of tonalita) {
          const mq = Number(t?.mq) || 0;
          if (mq <= 0) continue;
          out.push({
            name: [it.descrizione, t?.nome].filter(Boolean).join(' — '),
            quantity: mq,
            unit: 'mq',
            unit_cost: unitCost,
            product_code: prodCode,
          });
        }
      } else {
        const mq = Number(it.mq) || Number(it.quantity_sqm) || 0;
        if (mq > 0) {
          out.push({ name: it.descrizione || 'Materiale', quantity: mq, unit: 'mq', unit_cost: unitCost, product_code: prodCode });
        }
      }
    } else if (type === 'extra' || type === 'articolo' || type === 'accessorio') {
      const qty = Number(it.qta) || 0;
      if (qty <= 0) continue;
      out.push({
        name: it.descrizione || 'Voce',
        quantity: qty,
        unit: it.unita || 'pz',
        unit_cost: Number(it.prezzo_un) || 0,
        catalog_id: it.catalog_id || null,
        product_code: it.codice || null,
      });
    } else if (!type && Number(it?.quantity_sqm) > 0) {
      // formato legacy
      out.push({
        name: [it.product_type, it.color].filter(Boolean).join(' — ') || 'Materiale',
        quantity: Number(it.quantity_sqm) || 0,
        unit: 'mq',
        unit_cost: Number(it.unit_price) || 0,
      });
    }
  }
  return out;
};

/** Righe da salvare in sale_items (prodotti/articoli/accessori) e sale_additional_costs (servizi/extra) */
export const extractSaleLines = (quote: QuoteForConvert) => {
  const items: any[] = Array.isArray(quote.items) ? quote.items : [];
  const products: any[] = [];
  const costs: any[] = [];

  for (const it of items) {
    const type = String(it?.type || '');
    const qty = Number(it.qta ?? it.quantity_sqm ?? it.mq) || 0;
    const unitPrice = Number(it.prezzo_un ?? it.prezzo_mq ?? it.unit_price) || 0;
    const total = Number(it.importo ?? it.total_price) || round2(qty * unitPrice);
    const label = it.descrizione || [it.product_type, it.color].filter(Boolean).join(' — ') || 'Voce';

    if (type === 'servizio' || type === 'extra') {
      costs.push({
        cost_type: label,
        quantity: qty || null,
        unit: it.unita || null,
        unit_price: unitPrice,
        total_price: total,
      });
    } else if (qty > 0 || total > 0) {
      products.push({
        product_type: label,
        product_variant: it.unita || it.color || null,
        quantity_sqm: qty,
        unit_price: unitPrice,
        total_price: total,
      });
    }
  }
  return { products, costs };
};



interface Rate {
  key: string;
  label: string;
  /** Importo NETTO (imponibile) della rata in euro */
  amount: number;
  due_date: string;
  is_invoiced: boolean;
  invoice_number: string;
  invoiced_amount: number | null;
}

interface Props {
  open: boolean;
  quote: QuoteForConvert | null;
  onOpenChange: (open: boolean) => void;
  onConverted: () => void;
}

const addDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return format(d, 'yyyy-MM-dd');
};

const round2 = (n: number) => Math.round((Number(n) || 0) * 100) / 100;
const euro = (n: number) => `€${round2(n).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const newRate = (label: string, amount: number, days: number): Rate => ({
  key: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  label,
  amount: round2(amount),
  due_date: addDays(days),
  is_invoiced: false,
  invoice_number: '',
  invoiced_amount: null,
});

export const ConvertQuoteToSaleDialog = ({ open, quote, onOpenChange, onConverted }: Props) => {
  const [rates, setRates] = useState<Rate[]>([]);
  const [createSite, setCreateSite] = useState(true);
  const [siteStart, setSiteStart] = useState('');
  const [siteEnd, setSiteEnd] = useState('');
  const [addCommission, setAddCommission] = useState(false);
  const [salespersonId, setSalespersonId] = useState<string>('');
  const [salespeople, setSalespeople] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const subtotal = useMemo(() => {
    if (!quote) return 0;
    return round2(Number(quote.total_amount || 0) - Number(quote.vat_amount || 0));
  }, [quote]);

  /** Aliquota IVA presa direttamente dal preventivo (fallback 22%) */
  const vatRate = useMemo(() => {
    if (!quote) return 0.22;
    const vat = Number(quote.vat_amount || 0);
    if (subtotal > 0 && vat > 0) return Math.round((vat / subtotal) * 100) / 100;
    if (quote.vat_included) return 0;
    // fallback: aliquota del preventivo (frazione o percentuale), mai una costante
    return normalizeVatRate((quote as any).vat_rate) / 100;
  }, [quote, subtotal]);

  const matPreview = useMemo(() => (quote ? extractMaterialLines(quote) : []), [quote]);

  useEffect(() => {
    if (!open) return;
    const base = round2(Number(quote?.total_amount || 0) - Number(quote?.vat_amount || 0));
    // Rate accettate nel preventivo (quote_data.pagamenti: label + pct)
    const plan = (Array.isArray(quote?.quote_data?.pagamenti) ? quote!.quote_data.pagamenti : [])
      .filter((p: any) => Number(p?.pct) > 0);
    if (plan.length) {
      let used = 0;
      setRates(plan.map((p: any, i: number) => {
        const isLast = i === plan.length - 1;
        const amt = isLast ? round2(base - used) : round2(base * Number(p.pct) / 100);
        used = round2(used + amt);
        const label = [p.label, p.data].filter(Boolean).join(' — ') || `Rata ${i + 1}`;
        return newRate(label, amt, i * 30);
      }));
    } else {
      setRates([
        newRate('Acconto', round2(base * 0.3), 0),
        newRate('Saldo', round2(base * 0.7), 30),
      ]);
    }
    setCreateSite(true);
    setSiteStart(quote?.quote_data?.dataInizioLavori || '');
    setSiteEnd(quote?.quote_data?.dataFineLavori || '');
    setAddCommission(false);
    setSalespersonId('');
    (async () => {
      const { data: sps } = await supabase.from('salespeople').select('id, user_id, first_name, last_name, commission_rate, is_commission_earner').eq('is_active', true).order('first_name');
      setSalespeople(sps || []);
    })();
  }, [open, quote?.id, quote?.customer_id]);

  const allocated = round2(rates.reduce((s, r) => s + (Number(r.amount) || 0), 0));
  const residuo = round2(subtotal - allocated);

  const addRate = () => setRates([...rates, newRate(`Rata ${rates.length + 1}`, residuo > 0 ? residuo : 0, 30 * (rates.length + 1))]);
  const addSaldo = () => setRates([...rates, newRate('Saldo', residuo, 30 * (rates.length + 1))]);
  const removeRate = (k: string) => setRates(rates.filter(r => r.key !== k));
  const updateRate = (k: string, patch: Partial<Rate>) => setRates(rates.map(r => r.key === k ? { ...r, ...patch } : r));

  const handleConfirm = async () => {
    if (!quote) return;
    if (!quote.customer_id) { toast.error('Preventivo senza cliente'); return; }
    if (createSite && (!siteStart || !siteEnd)) { toast.error('Inserisci le date di inizio e fine lavori del cantiere'); return; }
    if (createSite && siteEnd < siteStart) { toast.error('La fine lavori è prima dell\'inizio'); return; }
    if (rates.length && Math.abs(residuo) > 0.02) {
      toast.error(`Le rate non coprono il totale: residuo ${euro(residuo)}`);
      return;
    }


    setSubmitting(true);
    const created = {
      sale_id: null as string | null,
      schedule_ids: [] as string[],
      commission_id: null as string | null,
      site_id: null as string | null,
      site_material_ids: [] as string[],
    };

    const rollback = async () => {
      // reverse order
      if (created.site_material_ids.length) await supabase.from('site_materials').delete().in('id', created.site_material_ids);
      if (created.site_id) await supabase.from('construction_sites').delete().eq('id', created.site_id);
      if (created.commission_id) await supabase.from('commissions').delete().eq('id', created.commission_id);
      if (created.schedule_ids.length) await supabase.from('payment_schedules').delete().in('id', created.schedule_ids);
      if (created.sale_id) await supabase.from('sales').delete().eq('id', created.sale_id);
    };

    try {
      const items: any[] = Array.isArray(quote.items) ? quote.items : [];
      const matLines = extractMaterialLines(quote);
      const firstItem: any = items[0];
      const totalQty = matLines.filter(m => m.unit === 'mq').reduce((s, m) => s + m.quantity, 0)
        || items.reduce((s: number, i: any) => s + (Number(i.quantity_sqm) || 0), 0);
      const totalAmount = Number(quote.total_amount) || 0;
      const vatAmount = Number(quote.vat_amount) || 0;
      const sub = round2(totalAmount - vatAmount);
      const unitPrice = totalQty > 0 ? round2(sub / totalQty) : 0;
      const vatRate = sub > 0 && vatAmount > 0
        ? Math.round((vatAmount / sub) * 100) / 100
        : (quote.vat_included ? 0 : normalizeVatRate((quote as any).vat_rate) / 100);
      const saleLines = extractSaleLines(quote);


      // Risoluzione codici catalogo (serve sia per il costo che per le righe materiali)
      const codes = Array.from(new Set(matLines.map(m => m.product_code).filter(Boolean))) as string[];
      const codeToId = new Map<string, string>();
      const costById = new Map<string, number>();
      if (codes.length) {
        const { data: prods } = await supabase.from('catalog_products').select('id, product_code, net_cost').in('product_code', codes);
        (prods || []).forEach((p: any) => {
          codeToId.set(p.product_code, p.id);
          costById.set(p.id, Number(p.net_cost || 0));
        });
      }

      // Costo totale: net_cost catalogo se disponibile, altrimenti costo unitario del preventivo
      const snapCost = Number((quote as any)?.quote_data?.contabilita?.snapshot?.total) || 0;
      const totalCost = snapCost > 0 ? snapCost : matLines.reduce((s, m) => {
        const pid = m.catalog_id || (m.product_code ? codeToId.get(m.product_code) : null);
        const unitCost = (pid && costById.get(pid)) || m.unit_cost || 0;
        return s + m.quantity * unitCost;
      }, 0);
      const marginAmount = Math.round((sub - totalCost) * 100) / 100;
      const marginPct = sub > 0 ? Math.round((marginAmount / sub) * 10000) / 100 : 0;
      if (sub > 0 && marginPct >= 95 && !window.confirm(
        `Attenzione: i costi registrati sono ${totalCost.toFixed(2)} € e il margine risulta ${marginPct}%.\n` +
        `Probabilmente mancano costi di materiale o posa nel preventivo (sezione Contabilità).\n\nConvertire comunque?`
      )) { setSubmitting(false); return; }

      // Nome cliente
      const { data: custInfo } = await supabase
        .from('customers')
        .select('first_name, last_name, company_name')
        .eq('id', quote.customer_id)
        .maybeSingle();
      const customerName = custInfo?.company_name
        || `${custInfo?.first_name || ''} ${custInfo?.last_name || ''}`.trim()
        || null;

      const productType = matLines[0]?.name
        || firstItem?.product_type
        || quote.quote_data?.prodotto?.nome
        || quote.subject
        || 'Fornitura';

      // a) Sale
      const { data: sale, error: saleErr } = await supabase.from('sales').insert({
        customer_id: quote.customer_id,
        customer_name: customerName,
        quote_id: quote.id,
        product_type: productType,
        color: firstItem?.color || quote.quote_data?.tonalita?.[0]?.nome || null,
        quantity_sqm: totalQty,
        sale_price: unitPrice,
        vat_included: quote.vat_included,
        vat_amount: vatAmount,
        vat_rate: vatRate,
        subtotal_amount: sub,
        total_amount: totalAmount,
        margin_amount: marginAmount,
        margin_percentage: marginPct,
        notes: `Convertito da preventivo ${quote.quote_number || ''}`.trim(),
      }).select().single();
      if (saleErr) throw saleErr;
      created.sale_id = sale.id;

      // a2) righe vendita complete dal preventivo
      if (saleLines.products.length) {
        const { error: itErr } = await supabase.from('sale_items').insert(
          saleLines.products.map(p => ({ ...p, sale_id: sale.id }))
        );
        if (itErr) throw itErr;
      }
      if (saleLines.costs.length) {
        const { error: acErr } = await supabase.from('sale_additional_costs').insert(
          saleLines.costs.map(c => ({ ...c, sale_id: sale.id }))
        );
        if (acErr) throw acErr;
      }



      // b) payment_schedules (importi netti; IVA e fatturazione tracciate a parte)
      const schedRows = rates.map(r => ({
        sale_id: sale.id,
        amount: round2(r.amount),
        due_date: r.due_date,
        is_paid: false,
        payment_type: r.label,
        is_invoiced: r.is_invoiced,
        invoice_number: r.is_invoiced ? (r.invoice_number || null) : null,
        invoiced_amount: r.is_invoiced ? (r.invoiced_amount ?? round2(r.amount * (1 + vatRate))) : null,
      })) as any[];

      if (schedRows.length) {
        const { data: schedIns, error: schedErr } = await supabase.from('payment_schedules').insert(schedRows).select('id');
        if (schedErr) throw schedErr;
        created.schedule_ids = (schedIns || []).map(s => s.id);
      }

      // c) commission
      if (addCommission && salespersonId) {
        const sp = salespeople.find(s => s.id === salespersonId);
        const pct = Number(sp?.commission_rate) || 0;
        if (sp?.user_id && pct > 0) {
          // avoid duplicate if trigger already created one from quote acceptance
          const { data: existing } = await supabase.from('commissions').select('id').eq('quote_id', quote.id).maybeSingle();
          if (!existing) {
            const { data: comm, error: commErr } = await supabase.from('commissions').insert({
              user_id: sp.user_id,
              quote_id: quote.id,
              sale_id: sale.id,
              customer_id: quote.customer_id,
              customer_name: customerName,

              base_amount: sub,
              percentage: pct,
              amount: Math.round((sub * pct / 100) * 100) / 100,
              status: 'da_liquidare',
            }).select('id').single();
            if (commErr) throw commErr;
            created.commission_id = comm.id;
          } else {
            // patch existing to link sale_id
            await supabase.from('commissions').update({
              sale_id: sale.id,
              customer_id: quote.customer_id,
              customer_name: customerName,
            }).eq('id', existing.id);

          }
        }
      }

      // d) construction_site
      if (createSite) {
        // dedup: if a site already exists for this quote, link it
        const { data: existingSite } = await supabase.from('construction_sites').select('id').eq('quote_id', quote.id).maybeSingle();
        let siteId = existingSite?.id as string | undefined;
        if (siteId) {
          await supabase.from('construction_sites').update({ sale_id: sale.id, budget_amount: sub, planned_start_date: siteStart, planned_end_date: siteEnd }).eq('id', siteId);
        } else {
          const { data: cust } = await supabase.from('customers').select('address, city, province, postal_code, country, company_name, first_name, last_name').eq('id', quote.customer_id).maybeSingle();
          const title = quote.project_name || quote.subject || `Cantiere ${quote.quote_number || ''}`.trim() || 'Cantiere';
          const { data: siteIns, error: siteErr } = await supabase.from('construction_sites').insert({
            title,
            project_name: quote.project_name || null,
            customer_id: quote.customer_id,
            lead_id: quote.lead_id || null,
            quote_id: quote.id,
            sale_id: sale.id,
            salesperson_id: salespersonId || null,
            budget_amount: sub,
            address: quote.site_address || cust?.address || null,
            city: quote.site_city || cust?.city || null,
            province: quote.site_province || cust?.province || null,
            postal_code: quote.site_postal_code || cust?.postal_code || null,
            country: quote.site_country || cust?.country || null,
            status: 'pianificato',
            priority: 'media',
            planned_start_date: siteStart,
            planned_end_date: siteEnd,
            notes: quote.notes || null,
          }).select('id').single();
          if (siteErr) throw siteErr;
          siteId = siteIns.id;
          created.site_id = siteId;
        }

        // e) site_materials dalle righe del preventivo (product_id già risolto sopra)
        const matRows = matLines.map(m => ({
          site_id: siteId!,
          product_id: m.catalog_id || (m.product_code ? codeToId.get(m.product_code) || null : null),
          material_name: m.name,
          quantity: m.quantity,
          unit: m.unit,
          unit_cost: m.unit_cost,
          notes: `Da preventivo ${quote.quote_number || ''}`.trim(),
        }));
        if (matRows.length) {
          const { data: matIns, error: matErr } = await supabase.from('site_materials').insert(matRows).select('id');
          if (matErr) throw matErr;
          created.site_material_ids = (matIns || []).map(m => m.id);
        }

      }

      // Mark quote as converted
      const { error: qErr } = await supabase.from('quotes').update({
        status: 'converted',
        converted_sale_id: sale.id,
        accepted_date: new Date().toISOString(),
      }).eq('id', quote.id);
      if (qErr) throw qErr;

      // Update customer totals
      const { data: cust2 } = await supabase.from('customers').select('total_value').eq('id', quote.customer_id).maybeSingle();
      await supabase.from('customers').update({
        status: 'working' as const,
        total_value: (Number(cust2?.total_value) || 0) + sub,
      }).eq('id', quote.customer_id);

      toast.success('Preventivo convertito in vendita');
      onOpenChange(false);
      onConverted();
    } catch (e: any) {
      console.error('Conversion failed:', e);
      await rollback();
      toast.error(`Conversione annullata: ${e?.message || 'errore sconosciuto'}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (!quote) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Conversione preventivo {quote.quote_number || ''}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-2">
          <div className="rounded-lg border p-3 text-sm bg-muted/30 space-y-1">
            <div className="flex justify-between"><span>Imponibile preventivo</span><strong>{euro(subtotal)}</strong></div>
            <div className="flex justify-between"><span>IVA {Math.round(vatRate * 100)}%</span><strong>{euro(subtotal * vatRate)}</strong></div>
            <div className="flex justify-between"><span>Totale con IVA</span><strong>{euro(subtotal * (1 + vatRate))}</strong></div>
          </div>


          <div className="space-y-2 rounded-lg border p-3">
            <div className="flex items-center gap-2">
              <Checkbox id="add-commission" checked={addCommission} onCheckedChange={(v) => setAddCommission(!!v)} />
              <Label htmlFor="add-commission" className="cursor-pointer">Prevedi una provvigione su questa vendita</Label>
            </div>
            {addCommission && (
              <Select value={salespersonId} onValueChange={setSalespersonId}>
                <SelectTrigger><SelectValue placeholder="Seleziona a chi va la provvigione" /></SelectTrigger>
                <SelectContent>
                  {salespeople.map(sp => (
                    <SelectItem key={sp.id} value={sp.id}>
                      {sp.first_name} {sp.last_name} — {Number(sp.commission_rate) || 0}%
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Piano rate (importi netti · IVA {Math.round(vatRate * 100)}% dal preventivo)</Label>
              <div className="flex items-center gap-2">
                <Button type="button" size="sm" variant="outline" onClick={addRate}><Plus className="w-3 h-3 mr-1" />Rata</Button>
                {Math.abs(residuo) > 0.02 && (
                  <Button type="button" size="sm" variant="secondary" onClick={addSaldo}>Aggiungi saldo {euro(residuo)}</Button>
                )}
              </div>
            </div>

            {rates.map(r => {
              const iva = round2((Number(r.amount) || 0) * vatRate);
              const lordo = round2((Number(r.amount) || 0) + iva);
              return (
                <div key={r.key} className="rounded-lg border p-3 space-y-2">
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <Input className="col-span-4" value={r.label} onChange={e => updateRate(r.key, { label: e.target.value })} placeholder="Descrizione" />
                    <div className="col-span-3 flex items-center gap-1">
                      <span className="text-sm text-muted-foreground">€</span>
                      <Input type="number" step="0.01" value={r.amount} onChange={e => updateRate(r.key, { amount: parseFloat(e.target.value) || 0 })} placeholder="Netto" />
                    </div>
                    <Input className="col-span-4" type="date" value={r.due_date} onChange={e => updateRate(r.key, { due_date: e.target.value })} />
                    <Button type="button" size="icon" variant="ghost" className="col-span-1" onClick={() => removeRate(r.key)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>

                  <div className="text-xs text-muted-foreground whitespace-nowrap">
                    Netto {euro(r.amount)} · IVA {Math.round(vatRate * 100)}% {euro(iva)} · <strong className="text-foreground">Totale {euro(lordo)}</strong>
                    {subtotal > 0 && <> · {round2((Number(r.amount) || 0) / subtotal * 100)}% del preventivo</>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Checkbox id={`inv-${r.key}`} checked={r.is_invoiced} onCheckedChange={(v) => updateRate(r.key, { is_invoiced: !!v, invoiced_amount: v ? lordo : null })} />
                    <Label htmlFor={`inv-${r.key}`} className="cursor-pointer text-sm">Fatturata</Label>
                    {r.is_invoiced && (
                      <>
                        <Input className="w-40 h-8" value={r.invoice_number} onChange={e => updateRate(r.key, { invoice_number: e.target.value })} placeholder="N° fattura" />
                        <div className="flex items-center gap-1">
                          <span className="text-sm text-muted-foreground">€</span>
                          <Input className="w-32 h-8" type="number" step="0.01" value={r.invoiced_amount ?? ''} onChange={e => updateRate(r.key, { invoiced_amount: e.target.value === '' ? null : parseFloat(e.target.value) })} placeholder="Importo fatt." />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            <div className="rounded-lg border p-3 text-sm space-y-1 bg-muted/30">
              <div className="flex justify-between"><span>Totale rate (netto)</span><strong>{euro(allocated)}</strong></div>
              <div className="flex justify-between"><span>IVA {Math.round(vatRate * 100)}%</span><strong>{euro(allocated * vatRate)}</strong></div>
              <div className="flex justify-between"><span>Totale rate (lordo)</span><strong>{euro(allocated * (1 + vatRate))}</strong></div>
              <div className={`flex justify-between ${Math.abs(residuo) > 0.02 ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                <span>Residuo da assegnare</span><strong>{euro(residuo)}</strong>
              </div>
            </div>

            {Math.abs(residuo) > 0.02 && (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="w-4 h-4" /> Le rate devono coprire l'intero imponibile del preventivo.
              </div>
            )}
          </div>


          <div className="flex items-center gap-2">
            <Checkbox id="create-site" checked={createSite} onCheckedChange={(v) => setCreateSite(!!v)} />
            <Label htmlFor="create-site" className="cursor-pointer">
              Crea cantiere da questa vendita ({matPreview.length} righe materiale dal preventivo)
            </Label>

          </div>
          {createSite && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="site-start">Inizio lavori *</Label>
                <Input id="site-start" type="date" value={siteStart} onChange={(e) => setSiteStart(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="site-end">Fine lavori *</Label>
                <Input id="site-end" type="date" value={siteEnd} min={siteStart || undefined} onChange={(e) => setSiteEnd(e.target.value)} />
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>Annulla</Button>
          <Button onClick={handleConfirm} disabled={submitting}>{submitting ? 'Conversione…' : 'Converti'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConvertQuoteToSaleDialog;
