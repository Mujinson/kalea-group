import { useState, useRef, useMemo } from "react";
import SiteEconomics from "@/components/admin/cantieri/SiteEconomics";
import { isAutoCoveredExpense, isMaterialExpense, isPlannedExpense, sumSiteMaterials } from "@/lib/siteEconomics";
import { WON_QUOTE_STATUSES } from "@/lib/quoteStatus";
import { useParams, useNavigate, Link } from "@/lib/router-compat";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import SitePhaseSelect from "@/components/admin/cantieri/SitePhaseSelect";
import SiteMoneyStrip from "@/components/admin/cantieri/SiteMoneyStrip";
import SiteInvoicesPanel from "@/components/admin/cantieri/SiteInvoicesPanel";
import SiteNumbersPanel from "@/components/admin/cantieri/SiteNumbersPanel";
import SitePhotoGalleries from "@/components/admin/cantieri/SitePhotoGalleries";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ArrowLeft, Upload, Trash2, Image, Film, FileText, Search, Download,
  Users, Package, Receipt, Clock, Plus, CalendarDays, MapPin, Phone, Mail, X,
  CheckCircle2, AlertCircle, Euro, Settings, AlertTriangle, Pencil
} from "lucide-react";
import { toast } from "sonner";
import { format, differenceInDays } from "date-fns";
import SiteConfigPanel, { priorityBadge } from "@/components/admin/cantieri/SiteConfigPanel";
import SiteIssuesPanel from "@/components/admin/cantieri/SiteIssuesPanel";
import SiteDailyCostsPanel from "@/components/admin/cantieri/SiteDailyCostsPanel";
import SiteStatusSelect from "@/components/admin/cantieri/SiteStatusSelect";
import SiteCrewPanel from "@/components/admin/cantieri/SiteCrewPanel";
import { buildWorkedHours, sumLaborCost, sumWorkedHours } from "@/lib/workedHours";
import { fetchAllRows } from "@/lib/fetchAllRows";

const EXPENSE_TYPES = [
  "Materiali", "Trasporto", "Attrezzatura", "Manodopera esterna",
  "Permessi", "Smaltimento", "Carburante", "Altro"
];

const MATERIAL_UNITS = ["pz", "mq", "ml", "kg", "lt", "sacchi", "bancali", "rotoli"];

const AdminCantiereDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [mediaSearch, setMediaSearch] = useState("");

  // Dialogs
  const [addWorkerOpen, setAddWorkerOpen] = useState(false);
  const [addMaterialOpen, setAddMaterialOpen] = useState(false);
  const [addExpenseOpen, setAddExpenseOpen] = useState(false);
  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(null);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [savingCost, setSavingCost] = useState(false);

  // Worker form
  const [workerForm, setWorkerForm] = useState({ worker_email: "", worker_role: "operaio", notes: "" });
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<string[]>([]);
  // Material form
  const [materialForm, setMaterialForm] = useState({ material_name: "", quantity: "", unit: "pz", unit_cost: "", notes: "" });
  // Expense form
  const [expenseForm, setExpenseForm] = useState({ expense_type: "Materiali", description: "", amount: "", expense_date: new Date().toISOString().split("T")[0]!, notes: "" });

  // Queries
  const { data: site } = useQuery({
    queryKey: ["construction-site", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("construction_sites").select("*").eq("id", id!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: media, isLoading: mediaLoading } = useQuery({
    queryKey: ["site-media", id],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("site_media").select("*").eq("site_id", id!).is("archived_at", null).order("created_at", { ascending: false });
      if (error) throw error;
      return data as any[];
    },
    enabled: !!id,
  });

  const { data: workers } = useQuery({
    queryKey: ["site-workers", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_workers" as any)
        .select("*, workers(id, first_name, last_name)")
        .eq("site_id", id!).order("created_at", { ascending: false });
      if (error) throw error;
      return data as any[];
    },
    enabled: !!id,
  });

  const { data: materials } = useQuery({
    queryKey: ["site-materials", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_materials" as any).select("*").eq("site_id", id!).order("usage_date", { ascending: false });
      if (error) throw error;
      return data as any[];
    },
    enabled: !!id,
  });

  const { data: expenses } = useQuery({
    queryKey: ["site-expenses", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_expenses" as any).select("*").eq("site_id", id!).order("expense_date", { ascending: false });
      if (error) throw error;
      return data as any[];
    },
    enabled: !!id,
  });

  const { data: workLogs } = useQuery({
    queryKey: ["site-work-logs", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_work_logs")
        .select("*, site_work_photos(*)")
        .eq("site_id", id!)
        .order("work_date", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: timeEntries } = useQuery({
    queryKey: ["site-time-entries", id],
    queryFn: () => fetchAllRows<any>(
      supabase.from("worker_time_entries" as any)
        .select("id, user_id, worker_id, site_id, event_type, event_at, event_date, latitude, longitude")
        .order("event_at", { ascending: true }),
    ),
    enabled: !!id,
  });

  const { data: workerRates } = useQuery({
    queryKey: ["site-worker-rates"],
    queryFn: async () => {
      const { data, error } = await supabase.from("workers").select("id, user_id, first_name, last_name, hourly_cost");
      if (error) throw error;
      return (data || []) as any[];
    },
  });

  const unifiedWorkLogs = useMemo(
    () => buildWorkedHours({ manualLogs: (workLogs || []) as any[], timeEntries: timeEntries || [], workers: workerRates || [], siteIdFilter: id, siteCoords: site ? { lat: (site as any).latitude ?? null, lng: (site as any).longitude ?? null } : null }),
    [workLogs, timeEntries, workerRates, id, site],
  );

  const { data: originQuote } = useQuery({
    queryKey: ["site-origin-quote", site?.quote_id],
    queryFn: async () => {
      const { data } = await supabase.from("quotes").select("id, quote_number").eq("id", site!.quote_id!).maybeSingle();
      return data;
    },
    enabled: !!site?.quote_id,
  });

  const { data: originSale } = useQuery({
    queryKey: ["site-origin-sale", (site as any)?.sale_id],
    queryFn: async () => {
      const { data } = await supabase.from("sales").select("id, sale_date, total_amount").eq("id", (site as any).sale_id).maybeSingle();
      return data;
    },
    enabled: !!(site as any)?.sale_id,
  });

  const budgetSummary = useMemo(() => {
    const budget = Number((site as any)?.budget_amount) || 0;
    const materialsCost = (materials || []).reduce((s: number, m: any) => s + (Number(m.total_cost) || 0), 0);
    const expensesCost = (expenses || []).reduce((s: number, e: any) => s + (Number(e.amount) || 0), 0);
    const laborCost = sumLaborCost(unifiedWorkLogs);
    const actual = materialsCost + expensesCost + laborCost;
    const delta = budget - actual;
    const pct = budget > 0 ? (actual / budget) * 100 : 0;
    return { budget, materialsCost, expensesCost, laborCost, actual, delta, pct };
  }, [site, materials, expenses, unifiedWorkLogs]);


  const { data: kpiChecklist } = useQuery({
    queryKey: ["site-checklist-kpi", id],
    queryFn: async () => {
      const { data } = await supabase.from("site_checklist_items" as any).select("completed_at").eq("site_id", id!);
      return (data as any[]) || [];
    },
    enabled: !!id,
  });
  const { data: kpiIssues } = useQuery({
    queryKey: ["site-issues-kpi", id],
    queryFn: async () => {
      const { data } = await supabase.from("site_issues" as any).select("status").eq("site_id", id!);
      return (data as any[]) || [];
    },
    enabled: !!id,
  });

  // --- Handlers ---

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !id) return;
    setUploading(true);
    let uploaded = 0;
    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop();
      const path = `${id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("site-media").upload(path, file);
      if (uploadError) { toast.error(`Errore upload: ${file.name}`); continue; }
      const { data: urlData } = supabase.storage.from("site-media").getPublicUrl(path);
      const fileType = file.type.startsWith("video") ? "video" : file.type.startsWith("image") ? "image" : "document";
      await supabase.from("site_media").insert({ site_id: id, file_url: urlData.publicUrl, file_name: file.name, file_type: fileType, file_size: file.size });
      uploaded++;
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    queryClient.invalidateQueries({ queryKey: ["site-media", id] });
    toast.success(`${uploaded} file caricati`);
  };

  const handleDeleteMedia = async (mediaId: string, fileUrl: string) => {
    // I file non si cancellano: si archiviano
    void fileUrl;
    await (supabase as any).from("site_media").update({ archived_at: new Date().toISOString(), is_cover: false }).eq("id", mediaId);
    queryClient.invalidateQueries({ queryKey: ["site-media", id] });
    queryClient.invalidateQueries({ queryKey: ["site-photos", id] });
    toast.success("File archiviato");
  };

  const handleAddWorker = async () => {
    if (!workerForm.worker_email || !id) { toast.error("Email obbligatoria"); return; }
    // Find user by email - we search in auth via user_roles or just store email
    // Since we can't query auth.users, we'll store the email and try to find the user_id
    const { data: userData } = await supabase.from("user_roles").select("user_id").limit(100);
    // Try to find by checking all users with operaio role
    // For now, we insert with a placeholder approach - admin knows the user_id
    // Better: look up user by their email from salespeople or a profiles approach

    // Simplified: store worker_user_id as the email for now, or use a known user_id
    // Let's try to find the user via auth - but we can't. Instead use a workaround:
    // The admin should know the user's ID or we look for operaio users

    // Actually, let's just insert directly - the admin will pick from existing operaio users
    toast.error("Usa il selettore per aggiungere un operaio esistente");
  };

  const handleAssignSelected = async (allWorkers: any[]) => {
    if (!id || selectedWorkerIds.length === 0) { toast.error("Seleziona almeno un operaio"); return; }
    const rows = selectedWorkerIds.map((wid) => {
      const w = allWorkers.find((x) => x.id === wid);
      return {
        site_id: id,
        worker_id: wid,
        worker_user_id: w?.user_id || null,
        worker_role: workerForm.worker_role,
        notes: workerForm.notes || null,
      };
    });
    const { error } = await supabase.from("site_workers" as any).insert(rows);
    if (error) {
      if (error.code === '23505') toast.error("Uno o più operai sono già assegnati");
      else toast.error("Errore: " + error.message);
      return;
    }
    toast.success(`${rows.length} operai assegnati`);
    setAddWorkerOpen(false);
    setSelectedWorkerIds([]);
    setWorkerForm({ worker_email: "", worker_role: "operaio", notes: "" });
    queryClient.invalidateQueries({ queryKey: ["site-workers", id] });
  };

  const handleRemoveWorker = async (workerId: string) => {
    if (!confirm("Rimuovere questo operaio dal cantiere?")) return;
    await supabase.from("site_workers" as any).delete().eq("id", workerId);
    queryClient.invalidateQueries({ queryKey: ["site-workers", id] });
    toast.success("Operaio rimosso");
  };

  const openMaterialForm = (material?: any) => {
    setEditingMaterialId(material?.id ?? null);
    setMaterialForm({ material_name: material?.material_name ?? "", quantity: material ? String(material.quantity) : "", unit: material?.unit ?? "pz", unit_cost: material ? String(material.unit_cost ?? 0) : "", notes: material?.notes ?? "" });
    setAddMaterialOpen(true);
  };

  const openExpenseForm = (expense?: any, type = "Altro") => {
    setEditingExpenseId(expense?.id ?? null);
    setExpenseForm({ expense_type: expense?.expense_type ?? type, description: expense?.description ?? "", amount: expense ? String(expense.amount) : "", expense_date: expense?.expense_date ?? new Date().toISOString().slice(0, 10), notes: expense?.notes ?? "" });
    setAddExpenseOpen(true);
  };

  const handleAddMaterial = async () => {
    if (!id || savingCost) return;
    const quantity = Number(materialForm.quantity.replace(',', '.'));
    const unitCost = Number(materialForm.unit_cost.replace(',', '.'));
    if (!materialForm.material_name.trim() || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(unitCost) || unitCost < 0) {
      toast.error("Inserisci nome, quantità positiva e costo valido"); return;
    }
    setSavingCost(true);
    const payload = { site_id: id, material_name: materialForm.material_name.trim(), quantity, unit: materialForm.unit, unit_cost: unitCost, notes: materialForm.notes || null };
    const { error } = editingMaterialId
      ? await supabase.from("site_materials").update(payload).eq("id", editingMaterialId).eq("site_id", id)
      : await supabase.from("site_materials").insert(payload);
    setSavingCost(false);
    if (error) { toast.error("Errore nel salvataggio: " + error.message); return; }
    toast.success(editingMaterialId ? "Materiale aggiornato" : "Materiale aggiunto");
    setAddMaterialOpen(false);
    queryClient.invalidateQueries();
  };

  const handleDeleteMaterial = async (matId: string) => {
    const { error } = await supabase.from("site_materials").delete().eq("id", matId);
    if (error) { toast.error(error.message); return; }
    queryClient.invalidateQueries();
    toast.success("Materiale eliminato");
  };

  const handleAddExpense = async () => {
    if (!id || savingCost) return;
    const amount = Number(expenseForm.amount.replace(',', '.'));
    if (!expenseForm.description.trim() || !expenseForm.amount || !Number.isFinite(amount) || amount < 0 || !expenseForm.expense_date) {
      toast.error("Inserisci descrizione, importo valido e data"); return;
    }
    setSavingCost(true);
    const payload = { site_id: id, expense_type: expenseForm.expense_type, description: expenseForm.description.trim(), amount, expense_date: expenseForm.expense_date, notes: expenseForm.notes || null };
    const { error } = editingExpenseId
      ? await supabase.from("site_expenses").update(payload).eq("id", editingExpenseId).eq("site_id", id)
      : await supabase.from("site_expenses").insert(payload);
    setSavingCost(false);
    if (error) { toast.error("Errore nel salvataggio: " + error.message); return; }
    toast.success(editingExpenseId ? "Spesa aggiornata" : "Spesa aggiunta");
    setAddExpenseOpen(false);
    queryClient.invalidateQueries();
  };

  const handleDeleteExpense = async (expId: string) => {
    const { error } = await supabase.from("site_expenses").delete().eq("id", expId);
    if (error) { toast.error(error.message); return; }
    queryClient.invalidateQueries();
    toast.success("Spesa eliminata");
  };

  const handleToggleExpensePaid = async (expId: string, currentPaid: boolean) => {
    await supabase.from("site_expenses" as any).update({
      is_paid: !currentPaid, paid_date: !currentPaid ? new Date().toISOString().split("T")[0]! : null
    }).eq("id", expId);
    queryClient.invalidateQueries({ queryKey: ["site-expenses", id] });
  };

  // Fetch workers (operai/posatori) from workers table for assignment
  const { data: operaioUsers } = useQuery({
    queryKey: ["assignable-workers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("workers")
        .select("id, first_name, last_name, user_id, role")
        .order("first_name");
      if (error) throw error;
      return data as any[];
    },
    enabled: addWorkerOpen,
  });

  const filteredMedia = media?.filter((m) => {
    if (!mediaSearch) return true;
    return m.file_name.toLowerCase().includes(mediaSearch.toLowerCase());
  });
  const images = filteredMedia?.filter((m) => m.file_type === "image") || [];
  const videos = filteredMedia?.filter((m) => m.file_type === "video") || [];
  const docs = filteredMedia?.filter((m) => m.file_type === "document") || [];

  // Stats
  const totalHours = sumWorkedHours(unifiedWorkLogs);
  const totalMaterialCost = sumSiteMaterials(materials || []);
  const totalExpenses = expenses?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;
  const unpaidExpenses = expenses?.filter(e => !e.is_paid).reduce((sum, e) => sum + (e.amount || 0), 0) || 0;

  // Incassi: somma preventivi accettati del cliente collegato al cantiere
  const { data: customerQuotes } = useQuery({
    queryKey: ["site-customer-quotes", site?.customer_id],
    enabled: !!site?.customer_id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quotes")
        .select("id, total_amount, status, project_name")
        .eq("customer_id", site!.customer_id!)
        .in("status", WON_QUOTE_STATUSES);
      if (error) throw error;
      return data || [];
    },
  });
  const totalIncassi = (customerQuotes || []).reduce((s, q: any) => s + (q.total_amount || 0), 0);
  const totalCosti = totalMaterialCost + totalExpenses;
  const margine = totalIncassi - totalCosti;
  const marginePerc = totalIncassi > 0 ? (margine / totalIncassi) * 100 : 0;

  if (!site) return <div className="p-8 text-center text-muted-foreground">Caricamento...</div>;

  const renderExpensePanel = (materialOnly = false) => {
    const panelExpenses = (expenses || []).filter(e => !materialOnly || isMaterialExpense(e.expense_type));
    return (
          <Card className="bg-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{materialOnly ? "Spese materiali" : "Spese registrate"}</CardTitle>
                  <div className="flex gap-4 mt-1">
                    <p className="text-sm text-muted-foreground">Totale registrato: €{panelExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0).toLocaleString("it-IT")}</p>

                  </div>
                </div>
                <Button size="sm" onClick={() => openExpenseForm(undefined, materialOnly ? "Materiali" : "Altro")}><Plus className="w-4 h-4 mr-2" /> Aggiungi</Button>
              </div>
            </CardHeader>
            <CardContent>
              {panelExpenses.length > 0 ? (
                <div className="space-y-2">
                  {panelExpenses.map((e: any) => (
                    <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border">
                      <div className="flex items-center gap-3">
                        <button onClick={() => handleToggleExpensePaid(e.id, e.is_paid)}>
                          {e.is_paid ? (
                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                          ) : (
                            <AlertCircle className="w-5 h-5 text-orange-400" />
                          )}
                        </button>
                        <div>
                          <p className="text-sm font-medium">{e.description}</p>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className="text-[10px]">{e.expense_type}</Badge>
                            <Badge variant="secondary" className="text-[10px]">{isAutoCoveredExpense(e.expense_type) ? "Già nella tariffa giornaliera" : isPlannedExpense(e.notes) ? "Prevista · esclusa dal consuntivo" : isMaterialExpense(e.expense_type) ? "Nel totale materiali" : "Nel totale altre spese"}</Badge>
                            <span className="text-xs text-muted-foreground">{e.expense_date ? format(new Date(e.expense_date), "dd/MM/yy") : ""}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold">€{(e.amount || 0).toLocaleString("it-IT")}</span>
                        <Button size="icon" variant="ghost" aria-label={`Modifica spesa ${e.description}`} title="Modifica spesa" onClick={() => openExpenseForm(e)}><Pencil className="w-3.5 h-3.5" /></Button>
                        <Button size="icon" variant="ghost" onClick={() => handleDeleteExpense(e.id)}>
                          <Trash2 className="w-3.5 h-3.5 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Nessuna spesa registrata
                </div>
              )}
            </CardContent>
          </Card>
    );
  };
  const materialPanel = (
          <Card className="bg-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Materiali</CardTitle>
                  {totalMaterialCost > 0 && <p className="text-sm text-muted-foreground mt-1">Costo totale: €{totalMaterialCost.toLocaleString("it-IT")}</p>}
                </div>
                <Button size="sm" onClick={() => openMaterialForm()}><Plus className="w-4 h-4 mr-2" /> Aggiungi</Button>
              </div>
            </CardHeader>
            <CardContent>
              {materials && materials.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full stack-table">
                    <thead>
                      <tr className="border-b text-left">
                        <th className="pb-2 text-xs font-medium text-muted-foreground">Materiale</th>
                        <th className="pb-2 text-xs font-medium text-muted-foreground">Quantità</th>
                        <th className="pb-2 text-xs font-medium text-muted-foreground">Costo unit.</th>
                        <th className="pb-2 text-xs font-medium text-muted-foreground">Totale</th>
                        <th className="pb-2 text-xs font-medium text-muted-foreground">Data</th>
                        <th className="pb-2"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {materials.map((m: any) => (
                        <tr key={m.id} className="border-b last:border-0">
                          <td data-label="Materiale" className="py-2 text-sm font-medium">{m.material_name}</td>
                          <td data-label="Quantità" className="py-2 text-sm">{m.quantity} {m.unit}</td>
                          <td data-label="Costo unit." className="py-2 text-sm">€{(m.unit_cost || 0).toFixed(2)}</td>
                          <td data-label="Totale" className="py-2 text-sm font-medium">€{(m.total_cost || 0).toFixed(2)}</td>
                          <td data-label="Data" className="py-2 text-xs text-muted-foreground">{m.usage_date ? format(new Date(m.usage_date), "dd/MM/yy") : "—"}</td>
                          <td className="py-2 text-right">
                            <Button size="icon" variant="ghost" aria-label={`Modifica materiale ${m.material_name}`} title="Modifica materiale" onClick={() => openMaterialForm(m)}><Pencil className="w-3.5 h-3.5" /></Button>
                            <Button size="icon" variant="ghost" onClick={() => handleDeleteMaterial(m.id)}>
                              <Trash2 className="w-3.5 h-3.5 text-destructive" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Nessun materiale registrato
                </div>
              )}
            </CardContent>
          </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/admin/cantieri")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <p className="text-xs text-muted-foreground">Cantieri › {site.title}</p>
          <h1 className="text-2xl font-bold text-foreground">{site.title}</h1>
          {site.project_name && <p className="text-sm text-muted-foreground">{site.project_name}</p>}
        </div>
        <div className="flex items-center gap-2">
          {site.priority && priorityBadge(site.priority)}
          {site.tipologia && <Badge variant="outline">{site.tipologia}</Badge>}
        </div>
      </div>

      <SitePhaseSelect site={site as any} />
      <SiteMoneyStrip siteId={site.id} />

      {/* Tabs */}
      <Tabs defaultValue="generale" className="space-y-4">
        <div className="-mx-1 overflow-x-auto pb-1">
        <TabsList className="bg-white border h-auto inline-flex w-max min-w-full justify-start">
          <TabsTrigger value="generale" className="gap-2 min-h-11 px-4"><Settings className="w-4 h-4" /> Generale</TabsTrigger>
          <TabsTrigger value="numeri" className="gap-2 min-h-11 px-4"><Receipt className="w-4 h-4" /> Numeri</TabsTrigger>
          <TabsTrigger value="costi" className="gap-2 min-h-11 px-4"><Clock className="w-4 h-4" /> Costi e giornate</TabsTrigger>
          <TabsTrigger value="materials" className="gap-2 min-h-11 px-4"><Package className="w-4 h-4" /> Materiali ({materials?.length || 0})</TabsTrigger>
          <TabsTrigger value="foto" className="gap-2 min-h-11 px-4"><Image className="w-4 h-4" /> Foto</TabsTrigger>
          <TabsTrigger value="documenti" className="gap-2 min-h-11 px-4"><Receipt className="w-4 h-4" /> Documenti e fatture</TabsTrigger>
        </TabsList>
        </div>

        <TabsContent value="generale" className="space-y-4">
          <Card className="bg-white"><CardContent className="p-4 flex flex-wrap gap-2">
            {site.customer_id && <Button asChild variant="outline" className="h-11"><Link to={`/admin/clienti?id=${site.customer_id}`}>Cliente</Link></Button>}
            {site.quote_id && <Button asChild variant="outline" className="h-11"><Link to={`/admin/preventivi?id=${site.quote_id}`}>Preventivo</Link></Button>}
            {(site as any).lead_id && <Button asChild variant="outline" className="h-11"><Link to={`/admin/leads?id=${(site as any).lead_id}`}>Lead d'origine</Link></Button>}
            {!site.customer_id && !site.quote_id && !(site as any).lead_id && <p className="text-sm text-muted-foreground">Nessun cliente, preventivo o lead collegato.</p>}
          </CardContent></Card>
      {/* Origin links + budget vs actual */}
      {(originQuote || originSale) && (
        <Card className="bg-white">
          <CardContent className="p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              {originSale && (
                <div>
                  <span className="text-muted-foreground">Vendita di origine: </span>
                  <Link to={`/admin/sales?sale=${originSale.id}`} className="text-primary hover:underline font-medium">
                    {format(new Date(originSale.sale_date), "dd/MM/yyyy")} — €{Number(originSale.total_amount).toLocaleString("it-IT")}
                  </Link>
                </div>
              )}
              {originQuote && (
                <div>
                  <span className="text-muted-foreground">Preventivo di origine: </span>
                  <Link to={`/admin/preventivi/modifica?edit=${originQuote.id}`} className="text-primary hover:underline font-medium">
                    {originQuote.quote_number || originQuote.id.slice(0, 8)}
                  </Link>
                </div>
              )}
            </div>

          </CardContent>
        </Card>
      )}

      {/* Info cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card className="bg-white">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center"><MapPin className="w-4 h-4 text-blue-600" /></div>
              <p className="text-xs text-muted-foreground">Indirizzo</p>
            </div>
            <p className="text-sm font-medium">{[site.address, site.city, site.province].filter(Boolean).join(", ") || "—"}</p>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center"><Clock className="w-4 h-4 text-green-600" /></div>
              <p className="text-xs text-muted-foreground">Ore totali</p>
            </div>
            <p className="text-xl font-bold">{totalHours}h</p>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center"><Users className="w-4 h-4 text-purple-600" /></div>
              <p className="text-xs text-muted-foreground">Contatto</p>
            </div>
            <p className="text-sm font-medium">{[site.contact_name, site.contact_surname].filter(Boolean).join(" ") || "—"}</p>
            {site.contact_phone && <p className="text-xs text-muted-foreground">{site.contact_phone}</p>}
          </CardContent>
        </Card>
      </div>

      {/* KPI cantiere */}
      {(() => {
        const total = (kpiChecklist || []).length;
        const done = (kpiChecklist || []).filter((c) => c.completed_at).length;
        const progress = total ? Math.round((done / total) * 100) : 0;
        const endRef = site.planned_end_date || site.end_date;
        const daysLeft = endRef ? differenceInDays(new Date(endRef), new Date()) : null;
        const openIssues = (kpiIssues || []).filter((i) => i.status !== "chiusa").length;
        const photoCount = (media || []).filter((m) => m.file_type === "image").length;
        const est = Number(site.estimated_hours || 0);
        return (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <KpiCard label="Avanzamento" value={`${progress}%`} sub={`${done}/${total} voci`} />
            <KpiCard label="Giorni residui" value={daysLeft === null ? "—" : String(daysLeft)} sub={daysLeft !== null && daysLeft < 0 ? "in ritardo" : ""} danger={daysLeft !== null && daysLeft < 0} />
            <KpiCard label="Ore lavorate" value={`${totalHours}h`} sub={est ? `su ${est}h previste` : "nessuna stima"} />
            <KpiCard label="Foto" value={String(photoCount)} sub="caricate" />
            <KpiCard label="Segnalazioni aperte" value={String(openIssues)} danger={openIssues > 0} />
          </div>
        );
      })()}

      {/* Date */}
      {(site.start_date || site.end_date || site.planned_start_date || site.planned_end_date) && (
        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
          <CalendarDays className="w-4 h-4" />
          {site.planned_start_date && <span>Prev. inizio: {format(new Date(site.planned_start_date), "dd/MM/yyyy")}</span>}
          {site.planned_end_date && <span>Prev. fine: {format(new Date(site.planned_end_date), "dd/MM/yyyy")}</span>}
          {site.start_date && <span>Inizio: {format(new Date(site.start_date), "dd/MM/yyyy")}</span>}
          {site.end_date && <span>Fine: {format(new Date(site.end_date), "dd/MM/yyyy")}</span>}
        </div>
      )}


          <SiteCrewPanel site={site} />
          <SiteIssuesPanel siteId={id!} />
        </TabsContent>

        <TabsContent value="costi">
      <SiteEconomics siteId={site.id} budget={(site as any)?.budget_amount} materialsDetails={<div className="space-y-4">{materialPanel}{renderExpensePanel(true)}</div>} expensesDetails={renderExpensePanel()} />
        </TabsContent>

        <TabsContent value="documenti" className="space-y-4">
          <SiteInvoicesPanel siteId={site.id} />
          <SiteConfigPanel siteId={id!} site={site} />
        </TabsContent>

        <TabsContent value="numeri">
          <SiteNumbersPanel siteId={site.id} quoteId={(site as any).quote_id} />
        </TabsContent>

        <TabsContent value="foto">
          <SitePhotoGalleries siteId={site.id} />
        </TabsContent>


        {/* WORKERS TAB */}
        <TabsContent value="costi" data-section="workers">
          <Card className="bg-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Operai assegnati</CardTitle>
                <Button size="sm" onClick={() => setAddWorkerOpen(true)}><Plus className="w-4 h-4 mr-2" /> Assegna operaio</Button>
              </div>
            </CardHeader>
            <CardContent>
              {workers && workers.length > 0 ? (
                <div className="space-y-3">
                  {workers.map((w: any) => (
                    <div key={w.id} className="flex items-center justify-between p-3 rounded-xl border">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{w.workers ? `${w.workers.first_name} ${w.workers.last_name}` : (w.worker_user_id?.slice(0, 8) + "…")}</p>
                          <p className="text-xs text-muted-foreground">{w.worker_role} · {w.is_active ? "Attivo" : "Inattivo"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {w.start_date && <span className="text-xs text-muted-foreground">Dal {format(new Date(w.start_date), "dd/MM/yy")}</span>}
                        <Button size="icon" variant="ghost" onClick={() => handleRemoveWorker(w.id)}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Nessun operaio assegnato a questo cantiere
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* MATERIALS TAB */}
        <TabsContent value="materials">
          {materialPanel}
        </TabsContent>

        {/* EXPENSES TAB */}
        <TabsContent value="costi" data-section="expenses">
          {renderExpensePanel()}
        </TabsContent>

        {/* WORK LOGS TAB */}
        <TabsContent value="costi" data-section="worklogs">
          <Card className="bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Registro attività ({totalHours}h totali)</CardTitle>
            </CardHeader>
            <CardContent>
              {unifiedWorkLogs.length > 0 ? (
                <div className="space-y-3">
                  {unifiedWorkLogs.map((log) => (
                    <div key={log.id} className="p-3 rounded-xl border">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">{log.hours_worked}h</Badge>
                          <span className="text-xs text-muted-foreground">{format(new Date(log.work_date), "dd/MM/yyyy")}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{log.worker_name || (log.worker_user_id ? `${log.worker_user_id.slice(0, 8)}...` : "—")}</span>
                      </div>
                      {log.notes && <p className="text-sm text-muted-foreground mb-2">{log.notes}</p>}
                      {log.materials_used && log.materials_used.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {log.materials_used.map((m: string, i: number) => (
                            <Badge key={i} variant="secondary" className="text-[10px]">{m}</Badge>
                          ))}
                        </div>
                      )}
                      {(log as any).site_work_photos && (log as any).site_work_photos.length > 0 && (
                        <div className="flex gap-2 mt-2">
                          {(log as any).site_work_photos.map((photo: any) => (
                            <img
                              key={photo.id}
                              src={photo.file_url}
                              alt=""
                              className="w-16 h-16 rounded-lg object-cover cursor-pointer border"
                              onClick={() => window.open(photo.file_url, "_blank")}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Nessuna attività registrata dagli operai
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* MEDIA TAB */}
        <TabsContent value="costi" data-section="crewcosts">
          <SiteDailyCostsPanel siteId={site.id} quoteId={site.quote_id} startDate={site.start_date || site.planned_start_date} />
        </TabsContent>

        <TabsContent value="foto" data-section="media">
          <Card className="bg-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Media ({media?.length || 0})</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Cerca file..." value={mediaSearch} onChange={(e) => setMediaSearch(e.target.value)} className="pl-9 w-48" />
                  </div>
                  <input ref={fileInputRef} type="file" multiple accept="image/*,video/*,.pdf,.doc,.docx" className="hidden" onChange={handleUpload} />
                  <Button onClick={() => fileInputRef.current?.click()} disabled={uploading} size="sm">
                    <Upload className="w-4 h-4 mr-2" /> {uploading ? "Caricamento..." : "Carica"}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {images.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium mb-3 flex items-center gap-2"><Image className="w-4 h-4" /> Foto ({images.length})</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {images.map((img) => (
                      <div key={img.id} className="group relative rounded-lg overflow-hidden border aspect-square">
                        <img src={img.file_url} alt={img.file_name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <div className="flex gap-1">
                            <Button size="icon" variant="secondary" className="w-8 h-8" onClick={() => window.open(img.file_url, "_blank")}><Download className="w-3.5 h-3.5" /></Button>
                            <Button size="icon" variant="destructive" className="w-8 h-8" onClick={() => handleDeleteMedia(img.id, img.file_url)}><Trash2 className="w-3.5 h-3.5" /></Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {videos.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium mb-3 flex items-center gap-2"><Film className="w-4 h-4" /> Video ({videos.length})</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {videos.map((vid) => (
                      <div key={vid.id} className="rounded-lg overflow-hidden border">
                        <video src={vid.file_url} controls className="w-full aspect-video object-cover" />
                        <div className="p-2 flex items-center justify-between">
                          <p className="text-xs truncate flex-1">{vid.file_name}</p>
                          <Button size="icon" variant="ghost" className="w-7 h-7" onClick={() => handleDeleteMedia(vid.id, vid.file_url)}><Trash2 className="w-3.5 h-3.5 text-destructive" /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {docs.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium mb-3 flex items-center gap-2"><FileText className="w-4 h-4" /> Documenti ({docs.length})</h3>
                  <div className="space-y-2">
                    {docs.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <p className="text-sm font-medium">{doc.file_name}</p>
                            {doc.file_size && <p className="text-xs text-muted-foreground">{(doc.file_size / 1024 / 1024).toFixed(1)} MB</p>}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button size="icon" variant="ghost" className="w-8 h-8" onClick={() => window.open(doc.file_url, "_blank")}><Download className="w-4 h-4" /></Button>
                          <Button size="icon" variant="ghost" className="w-8 h-8" onClick={() => handleDeleteMedia(doc.id, doc.file_url)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {(!filteredMedia || filteredMedia.length === 0) && !mediaLoading && (
                <div className="py-12 text-center">
                  <Image className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">Nessun file caricato</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ADD WORKER DIALOG */}
      <Dialog open={addWorkerOpen} onOpenChange={setAddWorkerOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assegna operaio al cantiere</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Ruolo</Label>
              <Select value={workerForm.worker_role} onValueChange={v => setWorkerForm({ ...workerForm, worker_role: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="operaio">Operaio</SelectItem>
                  <SelectItem value="capo_cantiere">Capo cantiere</SelectItem>
                  <SelectItem value="elettricista">Elettricista</SelectItem>
                  <SelectItem value="idraulico">Idraulico</SelectItem>
                  <SelectItem value="posatore">Posatore</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Note</Label>
              <Input value={workerForm.notes} onChange={e => setWorkerForm({ ...workerForm, notes: e.target.value })} placeholder="Note opzionali" />
            </div>
            <div className="space-y-2">
              <Label>Seleziona operai (multi)</Label>
              <div className="max-h-64 overflow-y-auto space-y-1 border rounded-lg p-2">
                {operaioUsers?.map((u: any) => {
                  const isAlready = workers?.some((w: any) => w.worker_id === u.id || (u.user_id && w.worker_user_id === u.user_id));
                  const isSelected = selectedWorkerIds.includes(u.id);
                  return (
                    <label
                      key={u.id}
                      className={`flex items-center gap-2 w-full p-2 rounded-lg text-sm transition-colors ${isAlready ? 'bg-muted/50 text-muted-foreground cursor-not-allowed' : 'hover:bg-muted cursor-pointer'} ${isSelected ? 'bg-primary/10' : ''}`}
                    >
                      <input
                        type="checkbox"
                        disabled={isAlready}
                        checked={isSelected}
                        onChange={() => setSelectedWorkerIds((s) => s.includes(u.id) ? s.filter(x => x !== u.id) : [...s, u.id])}
                      />
                      <span className="font-medium flex-1">{u.first_name} {u.last_name}</span>
                      {u.role && <Badge variant="outline" className="text-[10px]">{u.role}</Badge>}
                      {isAlready && <span className="text-xs text-muted-foreground">(già)</span>}
                    </label>
                  );
                })}
                {(!operaioUsers || operaioUsers.length === 0) && (
                  <p className="text-sm text-muted-foreground text-center py-4">Nessun operaio trovato. Crealo in "Operai".</p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => { setAddWorkerOpen(false); setSelectedWorkerIds([]); }}>Annulla</Button>
              <Button onClick={() => handleAssignSelected(operaioUsers || [])} disabled={selectedWorkerIds.length === 0}>
                Assegna {selectedWorkerIds.length > 0 && `(${selectedWorkerIds.length})`}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ADD MATERIAL DIALOG */}
      <Dialog open={addMaterialOpen} onOpenChange={setAddMaterialOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingMaterialId ? "Modifica materiale" : "Aggiungi materiale"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome materiale *</Label>
              <Input value={materialForm.material_name} onChange={e => setMaterialForm({ ...materialForm, material_name: e.target.value })} placeholder="Es: Cemento Portland" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label>Quantità *</Label>
                <Input type="number" value={materialForm.quantity} onChange={e => setMaterialForm({ ...materialForm, quantity: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Unità</Label>
                <Select value={materialForm.unit} onValueChange={v => setMaterialForm({ ...materialForm, unit: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MATERIAL_UNITS.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Costo unit. (€)</Label>
                <Input type="number" step="0.01" value={materialForm.unit_cost} onChange={e => setMaterialForm({ ...materialForm, unit_cost: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Note</Label>
              <Input value={materialForm.notes} onChange={e => setMaterialForm({ ...materialForm, notes: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setAddMaterialOpen(false)}>Annulla</Button>
              <Button onClick={handleAddMaterial} disabled={savingCost}>{savingCost ? "Salvataggio…" : "Salva"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ADD EXPENSE DIALOG */}
      <Dialog open={addExpenseOpen} onOpenChange={setAddExpenseOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingExpenseId ? "Modifica spesa" : "Aggiungi spesa"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tipo spesa</Label>
              <Select value={expenseForm.expense_type} onValueChange={v => setExpenseForm({ ...expenseForm, expense_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Array.from(new Set([expenseForm.expense_type, ...EXPENSE_TYPES])).map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Descrizione *</Label>
              <Input value={expenseForm.description} onChange={e => setExpenseForm({ ...expenseForm, description: e.target.value })} placeholder="Es: Noleggio ponteggio" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Importo (€) *</Label>
                <Input type="number" step="0.01" value={expenseForm.amount} onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Data</Label>
                <Input type="date" value={expenseForm.expense_date} onChange={e => setExpenseForm({ ...expenseForm, expense_date: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Note</Label>
              <Input value={expenseForm.notes} onChange={e => setExpenseForm({ ...expenseForm, notes: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setAddExpenseOpen(false)}>Annulla</Button>
              <Button onClick={handleAddExpense} disabled={savingCost}>{savingCost ? "Salvataggio…" : "Salva"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const KpiCard = ({ label, value, sub, danger }: { label: string; value: string; sub?: string; danger?: boolean }) => (
  <Card className="bg-white">
    <CardContent className="p-3">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`text-xl font-bold mt-1 ${danger ? "text-red-600" : "text-foreground"}`}>{value}</p>
      {sub && <p className="text-[11px] text-muted-foreground mt-0.5">{sub}</p>}
    </CardContent>
  </Card>
);

export default AdminCantiereDetail;
