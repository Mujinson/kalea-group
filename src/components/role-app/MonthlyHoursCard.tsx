import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { Loader2, HardHat, Truck } from 'lucide-react';
import { summarizeDay, formatHM, type TimeEntry } from '@/lib/timbrature';
import { fetchAllRows } from '@/lib/fetchAllRows';

const monthRange = (d = new Date()) => {
  const y = d.getFullYear();
  const m = d.getMonth();
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    start: `${y}-${pad(m + 1)}-01`,
    end: `${y}-${pad(m + 1)}-${pad(new Date(y, m + 1, 0).getDate())}`,
    label: d.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }),
  };
};

const MonthlyHoursCard = () => {
  const { user } = useAdminAuth();
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const { start, end, label } = useMemo(() => monthRange(), []);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const data = await fetchAllRows<TimeEntry>(supabase
        .from('worker_time_entries' as any)
        .select('*')
        .eq('user_id', user.id)
        .gte('event_date', start)
        .lte('event_date', end)
        .order('event_at', { ascending: true }));
      setEntries(data);
      setLoading(false);
    })();
  }, [user, start, end]);

  const days = useMemo(() => {
    const map = new Map<string, TimeEntry[]>();
    entries.forEach((e) => {
      if (!map.has(e.event_date)) map.set(e.event_date, []);
      map.get(e.event_date)!.push(e);
    });
    return Array.from(map.entries())
      .map(([date, ev]) => ({ date, summary: summarizeDay(ev) }))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [entries]);

  const totals = days.reduce(
    (acc, d) => {
      const site = d.summary.siteMinutes;
      const travel = d.summary.travelMinutes;
      return { site: acc.site + site, travel: acc.travel + travel, work: acc.work + d.summary.workMinutes };
    },
    { site: 0, travel: 0, work: 0 }
  );

  const longest = Math.max(1, ...days.map((d) => d.summary.workMinutes));

  return (
    <section className="rounded-[28px] border border-op-line bg-white p-5 shadow-op-card" aria-label="Le mie ore">
      <div className="flex items-baseline justify-between">
        <h3 className="text-[17px] font-semibold text-op-indigo">Le mie ore</h3>
        <span className="text-[12px] capitalize text-op-mute">{label}</span>
      </div>

      {loading ? (
        <div className="py-4 text-center text-[13px] text-op-mute">
          <Loader2 className="mr-1 inline h-4 w-4 animate-spin" /> Caricamento…
        </div>
      ) : days.length === 0 ? (
        <p className="mt-3 text-[14px] text-op-mute">Nessuna timbratura questo mese.</p>
      ) : (
        <>
          <div className="mt-4 flex items-end justify-between gap-4">
            <div>
              <div className="text-[40px] font-light leading-none tabular-nums tracking-tight text-op-indigo">
                {formatHM(totals.work)}
              </div>
              <div className="mt-1.5 text-[12px] text-op-mute">totale del mese</div>
            </div>
            <dl className="space-y-1.5 text-[13px]">
              <div className="flex items-center justify-end gap-2 text-op-indigo">
                <HardHat className="h-4 w-4 text-op-mute" />
                <dt className="text-op-mute">Cantiere</dt>
                <dd className="w-[64px] text-right font-semibold tabular-nums">{formatHM(totals.site)}</dd>
              </div>
              <div className="flex items-center justify-end gap-2 text-op-indigo">
                <Truck className="h-4 w-4 text-op-mute" />
                <dt className="text-op-mute">Viaggio</dt>
                <dd className="w-[64px] text-right font-semibold tabular-nums">{formatHM(totals.travel)}</dd>
              </div>
            </dl>
          </div>

          <ul className="mt-5 space-y-3">
            {days.map((d) => {
              const dl = new Date(d.date).toLocaleDateString('it-IT', { weekday: 'short', day: '2-digit', month: 'short' });
              return (
                <li key={d.date} className="grid grid-cols-[84px_minmax(0,1fr)_auto] items-center gap-3 text-[13px]">
                  <span className="capitalize text-op-indigo">{dl}</span>
                  <span className="h-1.5 overflow-hidden rounded-full bg-op-paper">
                    <span
                      className="block h-full rounded-full bg-op-indigo"
                      style={{ width: `${Math.round((d.summary.workMinutes / longest) * 100)}%` }}
                    />
                  </span>
                  <span className="tabular-nums text-op-mute">
                    <span className="font-medium text-op-indigo">{formatHM(d.summary.siteMinutes)}</span>
                    {' '}+ {formatHM(d.summary.travelMinutes)} viaggio
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
};

export default MonthlyHoursCard;
