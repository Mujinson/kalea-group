import { useEffect, useState } from 'react';
import { useNavigate } from '@/lib/router-compat';
import { supabase } from '@/integrations/supabase/client';
import { resolveSiteDates } from '@/lib/planner';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { greetingFor } from '@/lib/greeting';
import TimbratureCard from '@/components/role-app/TimbratureCard';
import MonthlyHoursCard from '@/components/role-app/MonthlyHoursCard';

import { Phone, MapPin, Camera, MessageSquare, Plus } from 'lucide-react';

const OperaioHome = () => {
  const { user } = useAdminAuth();
  const navigate = useNavigate();
  const [sites, setSites] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [firstName, setFirstName] = useState<string>('');

  useEffect(() => {
    if (!user) return;
    (async () => {
      const today = new Date().toISOString().slice(0, 10);

      const { data: w } = await supabase
        .from('workers')
        .select('first_name')
        .eq('user_id', user.id)
        .maybeSingle();
      const meta: any = (user as any).user_metadata || {};
      const fromMeta = (meta.first_name as string) ||
        ((meta.full_name as string) || (meta.name as string) || '').split(' ')[0];
      const fromEmail = (user.email || '').split('@')[0]!.split('.')[0];
      const n = (w?.first_name || fromMeta || fromEmail || '').trim();
      if (n) setFirstName(n.charAt(0).toUpperCase() + n.slice(1));

      // sites where I'm an active worker
      const { data: assigns } = await supabase
        .from('site_workers')
        .select('site_id, construction_sites(id,title,address,city,product_model,status,contact_phone,contact_name,contact_surname,start_date,end_date,planned_start_date,planned_end_date)')
        .eq('worker_user_id', user.id)
        .eq('is_active', true);

      const list = (assigns || [])
        .map((a: any) => a.construction_sites)
        .filter(Boolean)
        .map((s: any) => { const w = resolveSiteDates(s); return { ...s, start_date: w.start, end_date: w.end }; })
        .filter((s: any) =>
          (!s.start_date || s.start_date <= today) && (!s.end_date || s.end_date >= today)
        );
      setSites(list);

      // leads assigned directly to this user
      const { data: ld } = await supabase
        .from('leads')
        .select('id,name,phone,city,province,project_type,pipeline_stage')
        .eq('assigned_user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);
      setLeads(ld || []);

      setLoading(false);
    })();
  }, [user]);

  const today = new Date().toLocaleDateString('it-IT', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

  return (
    <div className="p-4 space-y-4">
      <div>
        <p className="text-[13px] text-op-mute capitalize">{today}</p>
        <h1 className="text-[28px] font-semibold tracking-tight text-op-indigo mt-1">
          {greetingFor(new Date())}{firstName ? `, ${firstName}` : ''}
        </h1>
      </div>

      <TimbratureCard />

      <MonthlyHoursCard />


      <button
        onClick={() => navigate('crea-preventivo')}
        className="w-full h-[56px] rounded-2xl border border-op-line bg-white text-op-indigo font-medium text-[15px] flex items-center justify-center gap-2 shadow-op-card active:scale-[0.98] transition-transform"
      >
        <Plus className="w-5 h-5" /> Crea preventivo
      </button>



      {loading && <div className="text-center py-8 text-op-mute">Caricamento…</div>}
      {!loading && sites.length === 0 && (
        <div className="bg-white rounded-[28px] border border-op-line p-6 text-center text-op-mute shadow-op-card">
          Nessun cantiere assegnato per oggi.
        </div>
      )}

      {!loading && sites.length > 0 && (
        <h2 className="pt-2 text-[17px] font-semibold text-op-indigo">I miei cantieri di oggi</h2>
      )}

      {sites.map((s) => {
        const cliente = [s.contact_name, s.contact_surname].filter(Boolean).join(' ') || s.title;
        const fullAddr = [s.address, s.city].filter(Boolean).join(', ');
        return (
          <div
            key={s.id}
            className="bg-white rounded-[28px] border border-op-line p-5 space-y-3 shadow-op-card"
          >
            <div>
              <div className="text-[18px] font-semibold text-op-indigo">{cliente}</div>
              {s.contact_phone && (
                <a
                  href={`tel:${s.contact_phone}`}
                  className="inline-flex items-center gap-2 mt-2 h-[44px] px-4 rounded-full bg-op-action text-white text-[14px] font-medium"
                >
                  <Phone className="w-4 h-4" /> {s.contact_phone}
                </a>
              )}
            </div>
            {fullAddr && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddr)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-[14px] text-op-action underline"
              >
                <MapPin className="w-4 h-4" /> {fullAddr}
              </a>
            )}
            {s.product_model && (
              <div className="text-[14px] text-op-indigo">
                <span className="text-op-mute">Prodotto:</span> {s.product_model}
              </div>
            )}
            <div className="text-[12px] uppercase tracking-wider text-op-mute">
              Stato: <span className="text-op-indigo font-medium">{s.status}</span>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => navigate(`/app/operaio/cantieri/${s.id}`)}
                className="flex-1 h-[52px] rounded-2xl bg-op-paper text-op-indigo font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
              >
                <Camera className="w-5 h-5" /> Foto
              </button>
              <button
                onClick={() => navigate(`/app/operaio/cantieri/${s.id}`)}
                className="flex-1 h-[52px] rounded-2xl bg-op-paper text-op-indigo font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
              >
                <MessageSquare className="w-5 h-5" /> Chat
              </button>
            </div>
          </div>
        );
      })}

      {leads.length > 0 && (
        <div className="space-y-3 pt-4">
          <h2 className="text-[18px] font-semibold text-op-indigo">Lead assegnati a me</h2>
          {leads.map((l) => {
            const place = [l.city, l.province].filter(Boolean).join(', ');
            return (
              <button
                key={l.id}
                onClick={() => navigate(`/app/operaio/lead/${l.id}`)}
                className="w-full text-left bg-white rounded-3xl border border-op-line p-4 space-y-1 shadow-op-card"
              >
                <div className="text-[15px] font-semibold text-op-indigo">{l.name}</div>
                {l.project_type && <div className="text-[13px] text-op-mute">{l.project_type}</div>}
                {(place || l.phone) && (
                  <div className="text-[12px] text-op-mute">{[place, l.phone].filter(Boolean).join(' · ')}</div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OperaioHome;
