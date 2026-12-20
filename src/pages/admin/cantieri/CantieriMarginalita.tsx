import { loadSitesFinancials } from '@/lib/siteFinancials';
import { useMemo } from 'react';
import { useNavigate } from '@/lib/router-compat';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { CrmPageHeader, CrmKpiTile, CrmKpiRow } from '@/components/admin/CrmShell';
import { DataTable } from '@/components/admin/DataTable';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { fmtEur } from '@/lib/finance';
import { marginColor } from '@/components/admin/cantieri/SiteEconomics';
import { fetchAllRows } from '@/lib/fetchAllRows';
import { OUTCOME_META, type EconomicsOutcome } from '@/lib/siteEconomics';
import { Percent, TrendingDown, TrendingUp } from 'lucide-react';
import { fixedMonthlyTotal } from '@/lib/fixedCosts';

const CantieriMarginalita = () => {
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['cantieri-marginalita'],
    queryFn: async () => {
      const [sites, fin, fixed] = await Promise.all([
        fetchAllRows(supabase.from('construction_sites').select('id, title, city, status').order('id')),
        loadSitesFinancials(),
        supabase.from('fixed_costs').select('amount, frequency'),
      ]);
      // UN NUMERO, UN POSTO: tutti i valori dalla fonte unica (venduto NETTO, utile sul netto).
      const rows = ((sites || []) as any[]).filter((s) => fin.has(s.id)).map((s: any) => {
        const f = fin.get(s.id)!;
        const eco = f.eco;
        return {
          ...s,
          revenue: f.sold,
          revenueGross: f.soldGross,
          contractAmount: eco.contractAmount,
          materialsCost: f.materials,
          laborCost: f.labor,
          travelAndNights: eco.travelCost + eco.overnightCost,
          sustainedExpenses: eco.sustainedExpenses,
          plannedExpenses: f.plannedExpenses,
          costs: f.totalCost,
          margin: f.margin,
          marginPct: f.marginPct,
          outcome: f.outcome,
          marginWithPlanned: f.marginWithPlanned,
          outcomeWithPlanned: f.outcomeWithPlanned,
        };
      });
      const generalMonthly = fixedMonthlyTotal((fixed.data || []) as any[]);
      return { rows, generalMonthly };
    },
  });

  const rows = useMemo(
    () => [...(data?.rows || [])].filter((r: any) => r.revenue > 0 || r.contractAmount > 0 || r.costs > 0 || r.plannedExpenses > 0).sort((a: any, b: any) => b.margin - a.margin),
    [data],
  );

  const totRev = rows.reduce((s: number, r: any) => s + r.revenue, 0);
  const totCost = rows.reduce((s: number, r: any) => s + r.costs, 0);
  const totMargin = totRev - totCost;

  return (
    <div className="space-y-4">
      <CrmPageHeader
        breadcrumb={['CRM', 'Cantieri', 'Marginalità']}
        title="Marginalità cantieri"
        subtitle="Economia completa per commessa: venduto netto (IVA esclusa), materiali, manodopera, viaggio/notti e spese"
      />

      <CrmKpiRow>
        <CrmKpiTile label="Venduto netto cantieri" value={fmtEur(totRev)} color="green" icon={<TrendingUp className="w-4 h-4" />} />
        <CrmKpiTile label="Costi sostenuti (netto)" value={fmtEur(totCost)} color="orange" icon={<TrendingDown className="w-4 h-4" />} />
        <CrmKpiTile label="Margine attuale" value={fmtEur(totMargin)} color={totMargin >= 0 ? 'green' : 'red'} icon={<Percent className="w-4 h-4" />} />
        <CrmKpiTile label="Costi generali / mese" value={fmtEur(data?.generalMonthly || 0)} color="slate" hint="Non imputati alle commesse" />
      </CrmKpiRow>

      <DataTable
        data={rows}
        loading={isLoading}
        searchPlaceholder="Cerca cantiere…"
        searchKeys={['title', 'city']}
        emptyTitle="Nessun dato di marginalità"
        emptyDescription="Registra fatture clienti e fatture fornitori collegate ai cantieri."
        onRowClick={(r) => navigate(`/admin/cantieri/${r.id}`)}
        columns={[
          { key: 'title', header: 'Cantiere', sortable: true, cell: (r) => <span className="font-medium">{r.title}</span> },
          { key: 'city', header: 'Città' },
          {
            key: 'revenue', header: 'Venduto netto', sortable: true, className: 'text-right', accessor: (r) => r.revenue,
            cell: (r) => fmtEur(r.revenue),
          },
          { key: 'materialsCost', header: 'Materiali', sortable: true, className: 'text-right', accessor: (r) => r.materialsCost, cell: (r) => fmtEur(r.materialsCost) },
          { key: 'laborCost', header: 'Manodopera', sortable: true, className: 'text-right', accessor: (r) => r.laborCost, cell: (r) => fmtEur(r.laborCost) },
          { key: 'travelAndNights', header: 'Viaggio / Notti', sortable: true, className: 'text-right', accessor: (r) => r.travelAndNights, cell: (r) => (r.travelAndNights > 0 ? fmtEur(r.travelAndNights) : '—') },
          { key: 'sustainedExpenses', header: 'Spese', sortable: true, className: 'text-right', accessor: (r) => r.sustainedExpenses, cell: (r) => fmtEur(r.sustainedExpenses) },
          { key: 'plannedExpenses', header: 'Previste', sortable: true, className: 'text-right text-muted-foreground', accessor: (r) => r.plannedExpenses, cell: (r) => (r.plannedExpenses > 0 ? fmtEur(r.plannedExpenses) : '—') },
          {
            key: 'margin', header: 'Margine attuale', sortable: true, className: 'text-right font-semibold', accessor: (r) => r.margin,
            cell: (r) => <span className={OUTCOME_META[r.outcome as EconomicsOutcome].textClass}>{fmtEur(r.margin)}</span>,
          },
          {
            key: 'marginWithPlanned', header: 'Margine previsto', sortable: true, className: 'text-right font-semibold', accessor: (r) => r.marginWithPlanned,
            cell: (r) => <span className={OUTCOME_META[r.outcomeWithPlanned as EconomicsOutcome].textClass}>{fmtEur(r.marginWithPlanned)}</span>,
          },
          {
            key: 'outcome', header: 'Esito', sortable: true, accessor: (r) => r.outcome,
            cell: (r) => (
              <div className="flex items-center gap-2">
                <Badge className={OUTCOME_META[r.outcome as EconomicsOutcome].badgeClass}>{OUTCOME_META[r.outcome as EconomicsOutcome].label}</Badge>
                <span className={`inline-block w-2 h-2 rounded-full ${marginColor(r.marginPct)}`} title={`${r.marginPct.toFixed(1)}%`} />
              </div>
            ),
          },
        ]}
      />

      <Card className="bg-white">
        <CardContent className="p-4 text-xs text-muted-foreground">
          Tutti i valori usano il motore economico unico di commessa (venduto netto IVA esclusa, indipendente da fatture/incassi; utile sul netto; materiali + spese materiali, manodopera entro 3 km, viaggio e notti fuori, spese sostenute; le spese <strong>PREVISTO</strong> incidono solo sul margine previsto). I costi generali restano fuori e valgono
          <span className="font-semibold text-foreground"> {fmtEur(data?.generalMonthly || 0)}/mese</span>.
        </CardContent>
      </Card>
    </div>
  );
};

export default CantieriMarginalita;
