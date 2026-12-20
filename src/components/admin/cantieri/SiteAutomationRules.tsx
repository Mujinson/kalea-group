import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

/** Regole automatiche delle fasi cantiere, attivabili/disattivabili. */
const SiteAutomationRules = () => {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ['site-automation-rules'],
    queryFn: async () => {
      const { data } = await (supabase as any).from('site_automation_rules').select('*').order('created_at');
      return (data || []) as any[];
    },
  });
  const toggle = async (r: any, v: boolean) => {
    const { error } = await (supabase as any).from('site_automation_rules').update({ enabled: v }).eq('id', r.id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ['site-automation-rules'] });
    return undefined;
};
  return (
    <details className="rounded-xl border bg-white p-3">
      <summary className="cursor-pointer text-sm font-semibold">Automazioni delle fasi</summary>
      <div className="mt-2 divide-y">
        {(data || []).map((r) => (
          <label key={r.id} className="flex min-h-[48px] items-center justify-between gap-3 py-2 text-sm">
            <span>{r.label}</span>
            <Switch checked={r.enabled} disabled={r.rule_key === 'quote_accepted_creates_site'} onCheckedChange={(v) => toggle(r, v)} />
          </label>
        ))}
      </div>
    </details>
  );
};
export default SiteAutomationRules;
