import { siteStatusLabel } from '@/lib/siteStatus';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from '@/lib/router-compat';
import { supabase } from '@/integrations/supabase/client';
import { resolveSiteDates } from '@/lib/planner';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { Hammer, MapPin, Loader2, ChevronRight } from 'lucide-react';

const statusColor = (s: string) => {
  const k = (s || '').toLowerCase();
  if (k.includes('attiv') || k.includes('corso')) return '#16A34A';
  if (k.includes('complet') || k.includes('chiuso')) return '#56657C';
  if (k.includes('sospes') || k.includes('pausa')) return '#EAB308';
  return '#2563EB';
};

const OperaioSites = () => {
  const { user } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith('/app/ibrido') ? '/app/ibrido' : '/app/operaio';
  const [sites, setSites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const { data: assigns } = await supabase
        .from('site_workers')
        .select('site_id, construction_sites(id,title,address,city,product_model,status,start_date,end_date,planned_start_date,planned_end_date)')
        .eq('worker_user_id', user.id)
        .eq('is_active', true);

      const list = (assigns || [])
        .map((a: any) => a.construction_sites)
        .filter(Boolean);
      setSites(list);
      setLoading(false);
    })();
  }, [user]);

  return (
    <div className="p-4 space-y-3">
      <div>
        <p className="text-[13px] text-op-mute uppercase tracking-wider">Tutti i cantieri</p>
        <h1 className="text-[24px] font-semibold text-op-indigo mt-1">
          {sites.length} {sites.length === 1 ? 'cantiere' : 'cantieri'}
        </h1>
      </div>

      {loading && (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-op-indigo" />
        </div>
      )}

      {!loading && sites.length === 0 && (
        <div className="bg-white rounded-xl border border-op-line p-6 text-center text-op-mute">
          Nessun cantiere assegnato.
        </div>
      )}

      {sites.map((s) => {
        const place = [s.address, s.city].filter(Boolean).join(', ');
        return (
          <article key={s.id} className="bg-white rounded-[24px] border border-op-line p-4 shadow-op-card">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-op-soft flex items-center justify-center text-op-action shrink-0">
                <Hammer className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-[16px] font-semibold text-op-indigo truncate">{s.title}</h2>
                {place && (
                  <div className="text-[13px] text-op-mute truncate flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{place}</span>
                  </div>
                )}
                <span
                  className="inline-block mt-1.5 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full text-white"
                  style={{ background: statusColor(s.status) }}
                >
                  {siteStatusLabel(s.status)}
                </span>
              </div>
            </div>
            <button
              onClick={() => navigate(`${basePath}/cantieri/${s.id}`)}
              className="mt-3 w-full h-[48px] rounded-2xl bg-op-action text-white text-[15px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              Apri scheda <ChevronRight className="w-5 h-5" />
            </button>
          </article>
        );
      })}
    </div>
  );
};

export default OperaioSites;
