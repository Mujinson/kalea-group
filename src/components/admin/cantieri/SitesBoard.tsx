import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@/lib/router-compat';
import { supabase } from '@/integrations/supabase/client';
import { useSitesFinancials } from '@/hooks/useSitesFinancials';
import { fmtEur } from '@/lib/finance';
import { resolveSiteDates } from '@/lib/planner';
import { SITE_PHASES, resolveSitePhase, sitePhaseLabel } from '@/lib/sitePhases';
import { useIsMobile } from '@/hooks/use-mobile';
import SitePhaseSelect from './SitePhaseSelect';
import { Phone, MessageCircle, Navigation, HardHat } from 'lucide-react';

function useCovers() {
  return useQuery({
    queryKey: ['site-covers'],
    queryFn: async () => {
      const { data } = await (supabase as any).from('site_media').select('site_id, file_url, is_cover, created_at').eq('file_type', 'image').is('archived_at', null).order('created_at', { ascending: false });
      const m = new Map<string, string>();
      // copertina scelta, altrimenti la foto più recente
      for (const r of (data || []) as any[]) if (!m.has(r.site_id)) m.set(r.site_id, r.file_url);
      for (const r of (data || []) as any[]) if (r.is_cover) m.set(r.site_id, r.file_url);
      return m;
    },
  });
}
function useCustomers() {
  return useQuery({
    queryKey: ['site-board-customers'],
    queryFn: async () => {
      const { data } = await supabase.from('customers').select('id, first_name, last_name, company_name, phone');
      return new Map(((data || []) as any[]).map((c) => [c.id, c]));
    },
  });
}
const customerName = (c: any) => (c ? c.company_name || [c.first_name, c.last_name].filter(Boolean).join(' ') : '');
const fmtD = (d?: string | null) => (d ? new Date(d).toLocaleDateString('it-IT', { day: '2-digit', month: 'short' }) : '');

export const SiteCard = ({ site, cover, customer, fin, mobile }: any) => {
  const navigate = useNavigate();
  const { start, end } = resolveSiteDates(site) as any;
  const phone = site.contact_phone || customer?.phone;
  const wa = phone ? `https://wa.me/${String(phone).replace(/[^0-9]/g, '').replace(/^(?!39)/, '39')}` : null;
  const addr = [site.address, site.city].filter(Boolean).join(', ');
  return (
    <div role="link" tabIndex={0} onClick={() => navigate(`/admin/cantieri/${site.id}`)} onKeyDown={(e) => e.key === 'Enter' && navigate(`/admin/cantieri/${site.id}`)}
      className="cursor-pointer overflow-hidden rounded-xl border bg-white shadow-sm hover:shadow-md transition-shadow">
      {cover ? <img src={cover} alt="" loading="lazy" className="h-28 w-full object-cover" /> :
        <div className="h-10 bg-muted/40 flex items-center px-3 text-muted-foreground"><HardHat className="w-4 h-4" /></div>}
      <div className="p-3 space-y-1.5">
        <p className="font-semibold leading-tight">{site.title}</p>
        <p className="text-xs text-muted-foreground truncate">{[customerName(customer), site.city].filter(Boolean).join(' · ') || '—'}</p>
        <div className="flex justify-between text-sm">
          <span className="font-medium">{fmtEur(fin?.sold || 0)}</span>
          <span className={fin && fin.margin < 0 ? 'text-red-600' : 'text-emerald-700'}>utile {fmtEur(fin?.margin || 0)}</span>
        </div>
        {(start || end) && <p className="text-xs text-muted-foreground">{fmtD(start)}{end ? ` → ${fmtD(end)}` : ''}</p>}
        {mobile && (
          <>
            <SitePhaseSelect site={site} />
            <div className="grid grid-cols-3 gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
              <a aria-disabled={!phone} href={phone ? `tel:${phone}` : undefined} className={`flex min-h-[48px] flex-col items-center justify-center rounded-lg text-xs ${phone ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}><Phone className="w-5 h-5" />Chiama</a>
              <a aria-disabled={!wa} href={wa || undefined} target="_blank" rel="noreferrer" className={`flex min-h-[48px] flex-col items-center justify-center rounded-lg text-xs ${wa ? 'bg-emerald-600 text-white' : 'bg-muted text-muted-foreground'}`}><MessageCircle className="w-5 h-5" />WhatsApp</a>
              <a aria-disabled={!addr} href={addr ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addr)}` : undefined} target="_blank" rel="noreferrer" className={`flex min-h-[48px] flex-col items-center justify-center rounded-lg text-xs ${addr ? 'bg-sky-600 text-white' : 'bg-muted text-muted-foreground'}`}><Navigation className="w-5 h-5" />Naviga</a>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/** Kanban per fase (computer) / lista verticale con azioni rapide (telefono). */
const SitesBoard = ({ sites }: { sites: any[] }) => {
  const isMobile = useIsMobile();
  const { data: fin } = useSitesFinancials();
  const { data: covers } = useCovers();
  const { data: customers } = useCustomers();
  const card = (s: any) => <SiteCard key={s.id} site={s} cover={covers?.get(s.id)} customer={customers?.get(s.customer_id)} fin={fin?.get(s.id)} mobile={isMobile} />;
  if (isMobile) return <div className="space-y-3">{sites.map(card)}</div>;
  const phases = [...SITE_PHASES.map((p) => p.value), ...(sites.some((s) => resolveSitePhase(s.phase, s.status) === 'annullato') ? ['annullato' as const] : [])];
  return (
    <div className="flex gap-3 overflow-x-auto pb-3">
      {phases.map((ph) => {
        const list = sites.filter((s) => resolveSitePhase(s.phase, s.status) === ph);
        const total = list.reduce((a, s) => a + (fin?.get(s.id)?.sold || 0), 0);
        const color = SITE_PHASES.find((p) => p.value === ph)?.color || 'bg-red-500';
        return (
          <div key={ph} className="w-72 shrink-0 rounded-xl bg-muted/30 p-2">
            <div className={`mb-2 rounded-lg ${color} px-3 py-2 text-white`}>
              <p className="text-sm font-semibold">{sitePhaseLabel(ph)} <span className="opacity-80">({list.length})</span></p>
              <p className="text-xs opacity-90">{fmtEur(total)}</p>
            </div>
            <div className="space-y-2">{list.map(card)}</div>
          </div>
        );
      })}
    </div>
  );
};
export default SitesBoard;
