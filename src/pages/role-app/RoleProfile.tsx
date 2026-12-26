import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { LogOut, Mail, Phone, User as UserIcon, Shield, CalendarOff } from 'lucide-react';
import TimeOffSheet from '@/components/role-app/TimeOffSheet';
import MonthlyHoursCard from '@/components/role-app/MonthlyHoursCard';

const RoleProfile = () => {
  const { user, role } = useAdminAuth();
  const [info, setInfo] = useState<{ first?: string | null; last?: string | null; phone?: string | null }>({});
  const [timeOffOpen, setTimeOffOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      if (role === 'commerciale' || role === 'ibrido') {
        const { data } = await supabase
          .from('salespeople')
          .select('first_name,last_name,phone')
          .eq('user_id', user.id)
          .maybeSingle();
        if (data) setInfo({ first: data.first_name, last: data.last_name, phone: data.phone });
      } else if (role === 'operaio') {
        const { data } = await supabase
          .from('workers')
          .select('first_name,last_name,phone')
          .eq('user_id', user.id)
          .maybeSingle();
        if (data) setInfo({ first: data.first_name, last: data.last_name, phone: data.phone });
      }
    })();
  }, [user, role]);

  const fullName = [info.first, info.last].filter(Boolean).join(' ') ||
    (user?.email || '').split('@')[0];
  const initials = (info.first?.[0] || user?.email?.[0] || '?').toUpperCase() +
    (info.last?.[0] || '').toUpperCase();

  const logout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/admin/login';
  };

  return (
    <div className="p-4 space-y-4">
      <div className="bg-white rounded-xl border border-op-line p-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-op-action text-white flex items-center justify-center text-[22px] font-semibold">
          {initials}
        </div>
        <div className="min-w-0">
          <div className="text-[18px] font-semibold text-op-indigo truncate">{fullName}</div>
          <div className="text-[12px] uppercase tracking-wider text-op-mute mt-1">{role || '—'}</div>
        </div>
      </div>

      {(role === 'operaio' || role === 'ibrido') && <MonthlyHoursCard />}

      <div className="bg-white rounded-xl border border-op-line divide-y divide-op-line">
        <div className="flex items-center gap-3 p-4">
          <Mail className="w-5 h-5 text-op-mute" />
          <div className="text-[14px] text-op-indigo truncate">{user?.email || '—'}</div>
        </div>
        {info.phone && (
          <a href={`tel:${info.phone}`} className="flex items-center gap-3 p-4">
            <Phone className="w-5 h-5 text-op-mute" />
            <div className="text-[14px] text-op-indigo">{info.phone}</div>
          </a>
        )}
        <div className="flex items-center gap-3 p-4">
          <Shield className="w-5 h-5 text-op-mute" />
          <div className="text-[14px] text-op-indigo capitalize">{role || 'utente'}</div>
        </div>
        <div className="flex items-center gap-3 p-4">
          <UserIcon className="w-5 h-5 text-op-mute" />
          <div className="text-[12px] text-op-mute font-mono truncate">{user?.id || '—'}</div>
        </div>
      </div>

      <button
        onClick={() => setTimeOffOpen(true)}
        className="w-full h-[52px] rounded-lg border border-op-line bg-white text-op-indigo font-medium flex items-center justify-center gap-2"
      >
        <CalendarOff className="w-5 h-5" /> Richiedi ferie / indisponibilità
      </button>

      <button
        onClick={logout}
        className="w-full h-[52px] rounded-lg bg-op-action text-white font-medium flex items-center justify-center gap-2"
      >
        <LogOut className="w-5 h-5" /> Esci
      </button>

      <TimeOffSheet open={timeOffOpen} onClose={() => setTimeOffOpen(false)} />
    </div>
  );
};

export default RoleProfile;
