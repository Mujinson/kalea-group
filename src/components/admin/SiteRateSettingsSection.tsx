import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const FIELDS: [string, string, string?][] = [
  ['normal_daily_rate', 'Giornata operaio standard (€)'],
  ['travel_daily_rate', 'Giornata in trasferta, tutto compreso (€)'],
  ['standard_day_hours', 'Ore di una giornata standard'],
  ['indoor_install_eur_sqm', 'Posa interna stimata (€/mq)'],
  ['underlay_eur_sqm', 'Telo interno (€/mq)'],
  ['transport_eur_km', 'Supplemento trasporto (€/km)'],
  ['transport_free_km', 'Km senza supplemento'],
  ['material_cost_factor', 'Coefficiente costo materiali (× listino)'],
  ['kronos_cost_factor', 'Coefficiente Kronos (× listino)'],
  ['transport_origin', 'Partenza km (trasferte e trasporto)', 'text'],
];

/** Tariffe cantiere Kalēa: un solo posto, letto dal calcolo dei numeri cantiere. */
const SiteRateSettingsSection = () => {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['site-rate-settings'],
    queryFn: async () => {
      const { data, error } = await supabase.from('site_rate_settings' as any).select('*').limit(1).maybeSingle();
      if (error) throw error;
      return data as any;
    },
  });
  const [form, setForm] = useState<Record<string, string>>({});
  useEffect(() => { if (data) setForm(Object.fromEntries(FIELDS.map(([k]) => [k, String(data[k] ?? '')]))); }, [data]);
  const save = useMutation({
    mutationFn: async () => {
      const patch: Record<string, unknown> = {};
      for (const [k, , t] of FIELDS) patch[k] = t === 'text' ? form[k]!.trim() : Number(String(form[k]).replace(',', '.'));
      const { error } = await supabase.from('site_rate_settings' as any).update({ ...patch, updated_at: new Date().toISOString() }).eq('id', data.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Tariffe cantiere salvate');
      qc.invalidateQueries({ queryKey: ['site-rate-settings'] });
      qc.invalidateQueries({ queryKey: ['sites-financials'] });
    },
    onError: () => toast.error('Salvataggio non riuscito'),
  });
  return (
    <Card className="bg-white">
      <CardHeader><CardTitle className="text-lg">Tariffe cantiere</CardTitle></CardHeader>
      <CardContent>
        {isLoading ? <p className="text-sm text-muted-foreground">Caricamento…</p> : !data ? <p className="text-sm text-muted-foreground">Nessuna impostazione trovata.</p> : (
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
            {FIELDS.map(([k, label, t]) => (
              <div key={k} className="space-y-1">
                <Label htmlFor={`rate-${k}`}>{label}</Label>
                <Input id={`rate-${k}`} className="h-11" inputMode={t === 'text' ? 'text' : 'decimal'} value={form[k] ?? ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
              </div>
            ))}
            <div className="sm:col-span-2"><Button type="submit" className="h-11" disabled={save.isPending}>Salva tariffe</Button></div>
          </form>
        )}
      </CardContent>
    </Card>
  );
};
export default SiteRateSettingsSection;
