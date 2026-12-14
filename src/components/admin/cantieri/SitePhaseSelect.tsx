import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { SITE_PHASES, CANCELLED_PHASE, finishBlockers, resolveSitePhase, sitePhaseLabel, type SitePhase } from '@/lib/sitePhases';

async function ruleEnabled(key: string) {
  const { data } = await (supabase as any).from('site_automation_rules').select('enabled').eq('rule_key', key).maybeSingle();
  return data ? !!data.enabled : true;
}

/** Cambia la fase di un cantiere applicando le automazioni attive. */
export async function changeSitePhase(site: { id: string; title?: string | null }, next: SitePhase): Promise<boolean> {
  if (await ruleEnabled('finish_requires_after_photos')) {
    const [{ count: after }, { count: report }] = await Promise.all([
      (supabase as any).from('site_media').select('id', { count: 'exact', head: true }).eq('site_id', site.id).eq('photo_phase', 'dopo').is('archived_at', null),
      (supabase as any).from('site_attachments').select('id', { count: 'exact', head: true }).eq('site_id', site.id).eq('category', 'Verbale fine lavori').is('archived_at', null),
    ]);
    const missing = finishBlockers(next, after || 0, (report || 0) > 0);
    if (missing.length) { toast.error(`Per passare a ${sitePhaseLabel(next)} serve ${missing.join(' e ')}.`); return false; }
  }
  const { error } = await (supabase as any).from('construction_sites').update({ phase: next }).eq('id', site.id);
  if (error) { toast.error(`Errore: ${error.message}`); return false; }
  if (next === 'finito' && (await ruleEnabled('finished_creates_invoice_todo'))) {
    await (supabase as any).from('admin_todos').insert({
      kind: 'emetti_fattura', site_id: site.id, due_date: new Date().toISOString().slice(0, 10),
      title: `Emetti fattura: ${site.title || 'cantiere'}`, detail: 'Cantiere finito: emetti la fattura nel programma esterno e registrala nel CRM.',
      link: `/admin/cantieri/${site.id}`,
    });
    await (supabase as any).from('site_automation_log').insert({ rule_key: 'finished_creates_invoice_todo', site_id: site.id, details: 'Attività emetti fattura creata' });
  }
  toast.success(`Fase: ${sitePhaseLabel(next)}`);
  return true;
}

/** Barra fasi toccabile (anche da telefono). */
const SitePhaseSelect = ({ site }: { site: { id: string; title?: string | null; phase?: string | null; status?: string | null } }) => {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const current = resolveSitePhase(site.phase, site.status);
  const idx = SITE_PHASES.findIndex((p) => p.value === current);
  const go = async (p: SitePhase) => {
    if (p === current || busy) return;
    setBusy(true);
    const ok = await changeSitePhase(site, p);
    setBusy(false);
    if (ok) qc.invalidateQueries();
  };
  return (
    <div className="space-y-1" onClick={(e) => e.stopPropagation()}>
      <div className="flex gap-1 overflow-x-auto pb-1">
        {SITE_PHASES.map((p, i) => (
          <button key={p.value} type="button" disabled={busy} onClick={() => go(p.value)}
            className={`min-h-[40px] shrink-0 rounded-md px-3 text-xs font-medium transition-colors ${i <= idx && current !== 'annullato' ? `${p.color} text-white` : 'bg-muted text-muted-foreground hover:bg-muted/70'}`}>
            {p.label}
          </button>
        ))}
        <button type="button" disabled={busy} onClick={() => go('annullato')}
          className={`min-h-[40px] shrink-0 rounded-md px-3 text-xs ${current === 'annullato' ? `${CANCELLED_PHASE.color} text-white` : 'bg-muted text-muted-foreground'}`}>Annullato</button>
      </div>
    </div>
  );
};
export default SitePhaseSelect;
