import { isSiteActive } from "@/lib/siteStatus";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Euro, TrendingUp, TrendingDown, AlertTriangle, HardHat } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { computeMargin, jobRevenue } from "@/lib/margin";
import { buildWorkedHours, groupHoursBySite } from "@/lib/workedHours";
import { fetchAllRows } from "@/lib/fetchAllRows";



const CantieriBudget = () => {
  const navigate = useNavigate();

  const { data: sites } = useQuery({
    queryKey: ["cb-sites"],
    queryFn: async () => {
      const { data, error } = await supabase.from("construction_sites").select("*").order("title");
      if (error) throw error;
      return data;
    },
  });

  const { data: materials } = useQuery({
    queryKey: ["cb-materials"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_materials").select("site_id, total_cost").limit(1000);
      if (error) throw error;
      return data as any[];
    },
  });

  const { data: expenses } = useQuery({
    queryKey: ["cb-expenses"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_expenses").select("site_id, amount, expense_type").limit(1000);
      if (error) throw error;
      return data as any[];
    },
  });

  const { data: workLogs } = useQuery({
    queryKey: ["cb-worklogs"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_work_logs").select("site_id, work_date, hours_worked, hourly_cost, worker_id, worker_user_id").limit(1000);
      if (error) throw error;
      return data as any[];
    },
  });

  const { data: timeEntries } = useQuery({
    queryKey: ["cb-time-entries"],
    queryFn: () => fetchAllRows<any>(
      supabase.from("worker_time_entries" as any).select("id, user_id, worker_id, site_id, event_type, event_at, event_date").order("event_at", { ascending: true }),
    ),
  });

  const { data: workers } = useQuery({
    queryKey: ["cb-workers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("workers").select("id, user_id, hourly_cost");
      if (error) throw error;
      return data as any[];
    },
  });

  const { data: revenueDocs } = useQuery({
    queryKey: ["cb-revenue-docs"],
    queryFn: async () => {
      const [inv, ps] = await Promise.all([
        supabase.from("customer_invoices").select("id, site_id, quote_id, subtotal, total, status, paid_amount, invoice_date, due_date, created_at"),
        supabase.from("payment_schedules").select("sale_id, invoice_id, amount, is_paid, paid_date, due_date, is_invoiced, invoiced_amount"),
      ]);
      return { invoices: (inv.data || []) as any[], schedules: (ps.data || []) as any[] };
    },
  });

  const hoursBySite = groupHoursBySite(
    buildWorkedHours({ manualLogs: workLogs || [], timeEntries: timeEntries || [], workers: workers || [] }),
  );

  // Build per-site budget comparison (budget reale dal cantiere, costo orario reale per operaio)
  const siteData = sites?.map(site => {
    const matCost = materials?.filter(m => m.site_id === site.id).reduce((s, m) => s + (m.total_cost || 0), 0) || 0;
    const expCost = expenses?.filter((e: any) => e.site_id === site.id && !['manodopera','trasporto','alloggio','vitto'].includes(e.expense_type)).reduce((s, e) => s + (e.amount || 0), 0) || 0;
    const siteWork = hoursBySite.get(site.id);
    const hours = siteWork?.hours || 0;
    const laborCost = siteWork?.laborCost || 0;
    const totalSpent = matCost + expCost + laborCost;
    const budget = Number((site as any).budget_amount || 0);
    const revenue = jobRevenue({ siteId: site.id, saleId: (site as any).sale_id, quoteId: (site as any).quote_id }, revenueDocs?.invoices || [], revenueDocs?.schedules || []);
    const { margin } = computeMargin(revenue, { materials: matCost, expenses: expCost, labor: laborCost });
    const residuo = budget - totalSpent;
    const pct = budget > 0 ? Math.round((totalSpent / budget) * 100) : 0;
    return { ...site, matCost, expCost, hours, laborCost, totalSpent, budget, revenue, margin, residuo, pct };
  }) || [];

  const totalSpent = siteData.reduce((s, d) => s + d.totalSpent, 0);
  const totalMat = siteData.reduce((s, d) => s + d.matCost, 0);
  const totalLabor = siteData.reduce((s, d) => s + d.laborCost, 0);
  const totalExp = siteData.reduce((s, d) => s + d.expCost, 0);

  const activeSites = siteData.filter(s => isSiteActive(s.status));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Budget vs Consuntivo</h1>
        <p className="text-sm text-muted-foreground">Confronto budget/speso per ogni cantiere</p>
      </div>

      {/* Global KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="bg-white">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Speso Totale</p>
            <p className="text-xl font-bold">€{totalSpent.toLocaleString("it-IT")}</p>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Materiali</p>
            <p className="text-xl font-bold text-blue-600">€{totalMat.toLocaleString("it-IT")}</p>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Manodopera</p>
            <p className="text-xl font-bold text-green-600">€{totalLabor.toLocaleString("it-IT")}</p>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Altre spese</p>
            <p className="text-xl font-bold text-orange-600">€{totalExp.toLocaleString("it-IT")}</p>
          </CardContent>
        </Card>
      </div>

      {/* Per-site comparison */}
      <div className="space-y-3">
        {activeSites.length === 0 && (
          <Card className="bg-white"><CardContent className="p-8 text-center text-sm text-muted-foreground">Nessun cantiere con dati di spesa</CardContent></Card>
        )}
        {activeSites.filter(s => s.totalSpent > 0).sort((a, b) => b.totalSpent - a.totalSpent).map((s) => (
          <Card
            key={s.id}
            className="bg-white cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate(`/admin/cantieri/${s.id}`)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <HardHat className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-semibold">{s.title}</p>
                    <p className="text-xs text-muted-foreground">{s.city}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold ${s.margin >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {s.margin >= 0 ? "+" : ""}€{s.margin.toLocaleString("it-IT")}
                  </p>
                  <p className="text-xs text-muted-foreground">margine su fatturato €{s.revenue.toLocaleString("it-IT")}</p>
                  {s.budget > 0 && <p className={`text-xs ${s.residuo >= 0 ? "text-green-600" : "text-red-600"}`}>budget residuo {s.residuo >= 0 ? "+" : ""}€{s.residuo.toLocaleString("it-IT")}</p>}
                </div>
              </div>

              <div className="mb-2">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Speso: €{s.totalSpent.toLocaleString("it-IT")}</span>
                  <span>{s.budget > 0 ? `Budget: €${s.budget.toLocaleString("it-IT")}` : "Budget non impostato"}</span>
                </div>
                <Progress value={Math.min(s.pct, 100)} className={`h-2 ${s.pct > 100 ? "[&>div]:bg-red-500" : s.pct > 80 ? "[&>div]:bg-amber-500" : ""}`} />
              </div>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                  Mat. €{s.matCost.toLocaleString("it-IT")}
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  Lav. €{s.laborCost.toLocaleString("it-IT")}
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-orange-500" />
                  Spese €{s.expCost.toLocaleString("it-IT")}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CantieriBudget;
