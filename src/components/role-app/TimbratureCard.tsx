import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { toast } from 'sonner';
import { Loader2, MapPin, AlertTriangle, Navigation, Coffee, Play, Flag, Home, Moon, type LucideIcon } from 'lucide-react';
import {
  EVENT_LABELS,
  STAGE_ORDER,
  nextEvents,
  missingRequired,
  recordTimbratura,
  summarizeDay,
  formatHM,
  todayKey,
  type TimbratureEventType,
  type TimeEntry,
} from '@/lib/timbrature';
import { MIN_PAUSE_MINUTES, pauseEndWaitMs, isPauseTooShortError, formatCountdown } from '@/lib/pauseRule';
import { reverseGeocode } from '@/lib/geo';
import { fetchAllRows } from '@/lib/fetchAllRows';

const STEP_ICONS: Record<TimbratureEventType, LucideIcon> = {
  start_home: Navigation,
  arrive_site: MapPin,
  pause_start: Coffee,
  pause_end: Play,
  leave_site: Flag,
  arrive_home: Home,
};

const STATUS: Record<TimbratureEventType, string> = {
  start_home: 'In viaggio verso il cantiere',
  arrive_site: 'In cantiere',
  pause_start: 'In pausa',
  pause_end: 'In cantiere',
  leave_site: 'Rientro a casa',
  arrive_home: 'Giornata chiusa',
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="flex-1 text-center">
    <div className="text-[17px] font-semibold text-white tabular-nums leading-none">{value}</div>
    <div className="text-[11px] text-white/55 mt-1.5">{label}</div>
  </div>
);

const TimbratureCard = () => {
  const { user } = useAdminAuth();
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<TimbratureEventType | null>(null);
  const [workerId, setWorkerId] = useState<string | null>(null);
  const [assignedSite, setAssignedSite] = useState<{ id: string; latitude: number | null; longitude: number | null; title: string } | null>(null);
  const [addresses, setAddresses] = useState<Record<string, string>>({});
  const [now, setNow] = useState(() => new Date());

  // Orologio della console: serve anche al conto alla rovescia della pausa.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const load = useCallback(async () => {
    if (!user) return;
    const today = todayKey();
    const rows = await fetchAllRows<TimeEntry>(supabase
      .from('worker_time_entries' as any)
      .select('*')
      .eq('user_id', user.id)
      .eq('event_date', today)
      .order('event_at', { ascending: true }));
    setEntries(rows);
    setLoading(false);

    // Resolve addresses for entries with coordinates
    rows.forEach(async (e) => {
      if (e.latitude == null || e.longitude == null) return;
      const address = await reverseGeocode(e.latitude, e.longitude);
      if (address) {
        setAddresses((prev) => ({ ...prev, [e.id]: address }));
      }
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: w } = await supabase
        .from('workers')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();
      setWorkerId(w?.id || null);

      const today = new Date().toISOString().slice(0, 10);
      const { data: a } = await supabase
        .from('site_workers')
        .select('site_id, construction_sites(id,title,latitude,longitude,start_date,end_date,planned_start_date,planned_end_date)')
        .eq('worker_user_id', user.id)
        .eq('is_active', true);
      const site = (a || [])
        .map((x: any) => x.construction_sites)
        .filter(Boolean)
        .find((s: any) =>
          (!(s.start_date || s.planned_start_date) || (s.start_date || s.planned_start_date) <= today) && (!(s.end_date || s.planned_end_date) || (s.end_date || s.planned_end_date) >= today)
        );
      if (site) {
        setAssignedSite({
          id: site.id,
          title: site.title,
          latitude: site.latitude ?? null,
          longitude: site.longitude ?? null,
        });
      }
      load();
    })();
  }, [user, load]);

  const lastEntry = entries.length ? entries[entries.length - 1]! : null;
  const lastType: TimbratureEventType | null = lastEntry ? lastEntry.event_type : null;
  const next = nextEvents(lastType, entries);
  const nextType = next[0] ?? null;
  const summary = summarizeDay(entries);
  const missing = missingRequired(entries);
  const dayClosed = entries.some((e) => e.event_type === 'arrive_home');
  const done = new Set(entries.map((e) => e.event_type));

  // Pausa minima: "Fine pausa" si sblocca 15 minuti dopo "Inizio pausa".
  // Il tetto copre un orologio del telefono leggermente indietro rispetto al server.
  const pauseWaitMs = nextType === 'pause_end' ? Math.min(pauseEndWaitMs(entries, now), MIN_PAUSE_MINUTES * 60_000) : 0;
  const pauseLocked = pauseWaitMs > 0;
  const pauseProgress = Math.min(1, 1 - pauseWaitMs / (MIN_PAUSE_MINUTES * 60_000));

  const [onLeaveNext, setOnLeaveNext] = useState(false);

  // Prossimo giorno lavorativo (salta sabato/domenica)
  const nextWorkingDay = (() => {
    const d = new Date();
    do {
      d.setDate(d.getDate() + 1);
    } while (d.getDay() === 0 || d.getDay() === 6);
    return d;
  })();
  const isTomorrow = (() => {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    return t.toDateString() === nextWorkingDay.toDateString();
  })();

  useEffect(() => {
    if (!user || !dayClosed) return;
    (async () => {
      const iso = `${nextWorkingDay.getFullYear()}-${String(nextWorkingDay.getMonth() + 1).padStart(2, '0')}-${String(nextWorkingDay.getDate()).padStart(2, '0')}`;
      const { data } = await supabase
        .from('time_off_requests' as any)
        .select('id')
        .eq('user_id', user.id)
        .eq('status', 'approved')
        .lte('start_date', iso)
        .gte('end_date', iso)
        .limit(1);
      setOnLeaveNext(((data as any[]) || []).length > 0);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, dayClosed]);

  const farewell = onLeaveNext
    ? 'Buone ferie'
    : isTomorrow
      ? 'A domani'
      : `A ${nextWorkingDay.toLocaleDateString('it-IT', { weekday: 'long' })}`;

  const handleClick = async (type: TimbratureEventType) => {
    if (!user) return;
    if (type === 'pause_end' && pauseEndWaitMs(entries) > 0) {
      toast.info(`La pausa dura almeno ${MIN_PAUSE_MINUTES} minuti`, {
        description: `Potrai timbrare «Fine pausa» tra ${formatCountdown(pauseEndWaitMs(entries))}.`,
      });
      return;
    }
    setBusy(type);
    try {
      const site = ['arrive_site', 'pause_start', 'pause_end', 'leave_site'].includes(type) ? assignedSite : null;
      const { gpsError } = await recordTimbratura({
        userId: user.id,
        eventType: type,
        workerId,
        site,
      });
      if (gpsError) toast.warning('Timbratura salvata senza GPS: ' + gpsError);
      else if (type === 'arrive_home')
        toast.success('Per oggi è tutto', { description: `Ti auguriamo una buona serata. ${farewell}!` });
      else toast.success('Timbratura registrata');
      await load();
    } catch (e: any) {
      if (isPauseTooShortError(e?.message)) {
        toast.error(`La pausa dura almeno ${MIN_PAUSE_MINUTES} minuti`, {
          description: 'La «Fine pausa» non è stata registrata: riprova tra poco.',
        });
        await load();
      } else {
        toast.error('Errore: ' + (e?.message || 'timbratura non salvata'));
      }
    } finally {
      setBusy(null);
    }
  };

  const shell =
    'relative overflow-hidden rounded-[28px] bg-op-night text-white p-5 shadow-op-card';
  const glow = (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          'radial-gradient(120% 70% at 100% 0%, color-mix(in oklab, var(--color-op-glow) 38%, transparent), transparent 62%), radial-gradient(90% 60% at 0% 100%, color-mix(in oklab, var(--color-op-tan) 22%, transparent), transparent 60%)',
      }}
    />
  );

  const totals = (
    <div className="flex items-stretch divide-x divide-white/10 rounded-2xl bg-white/[0.06] py-3">
      <Stat label="Cantiere" value={formatHM(summary.siteMinutes)} />
      <Stat label="Viaggio" value={formatHM(summary.travelMinutes)} />
      <Stat label="Pausa" value={formatHM(summary.pauseMinutes)} />
    </div>
  );

  if (!loading && dayClosed) {
    return (
      <section className={shell} aria-label="Timbratura di oggi">
        {glow}
        <div className="relative space-y-5 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-op-tan/60 text-op-tan">
            <Moon className="h-7 w-7" />
          </div>
          <div>
            <h3 className="text-[22px] font-semibold">Per oggi è tutto</h3>
            <p className="mt-1 text-[14px] text-white/65">Ti auguriamo una buona serata.</p>
            <p className="mt-2 text-[16px] font-medium capitalize text-op-tan">{farewell}</p>
          </div>
          {totals}
        </div>
      </section>
    );
  }

  const clock = now.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  const sinceMin = lastEntry ? Math.max(0, Math.floor((now.getTime() - new Date(lastEntry.event_at).getTime()) / 60000)) : 0;
  const NextIcon = nextType ? STEP_ICONS[nextType] : null;

  return (
    <section className={shell} aria-label="Timbratura di oggi">
      {glow}
      <div className="relative space-y-5">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-op-tan">
              {lastType ? STATUS[lastType] : 'Pronto a partire'}
            </p>
            <p className="mt-1 text-[12px] text-white/55">
              {lastEntry ? (sinceMin < 1 ? 'da adesso' : `da ${formatHM(sinceMin)}`) : 'Timbra la partenza quando esci di casa'}
            </p>
          </div>
          <div className="text-[44px] font-light leading-none tabular-nums tracking-tight" aria-label={`Ora attuale ${clock}`}>
            {clock}
          </div>
        </div>

        {loading ? (
          <div className="py-6 text-center text-[13px] text-white/60">
            <Loader2 className="mr-1 inline h-4 w-4 animate-spin" /> Caricamento…
          </div>
        ) : (
          <>
            {/* Le sei tappe della giornata */}
            <ol className="flex items-center" aria-label="Tappe della giornata">
              {STAGE_ORDER.map((t, i) => {
                const Icon = STEP_ICONS[t];
                const isDone = done.has(t);
                const isNext = nextType === t;
                const following = STAGE_ORDER[i + 1];
                return (
                  <li key={t} className="flex flex-1 items-center last:flex-none">
                    <span
                      aria-label={`${EVENT_LABELS[t].short}: ${isDone ? 'fatta' : isNext ? 'prossima' : 'da fare'}`}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        isDone
                          ? 'bg-op-tan text-op-night'
                          : isNext
                            ? 'border border-op-tan text-op-tan motion-safe:animate-pulse'
                            : 'border border-white/15 text-white/35'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    {following && (
                      <span className={`mx-1 h-px flex-1 ${done.has(following) ? 'bg-op-tan' : 'bg-white/15'}`} />
                    )}
                  </li>
                );
              })}
            </ol>

            {/* Pausa in corso: conto alla rovescia dei 15 minuti */}
            {pauseLocked && (
              <div className="rounded-2xl bg-white/[0.06] p-4" role="status">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[14px] text-white/75">Fine pausa disponibile tra</span>
                  <span className="text-[26px] font-semibold tabular-nums leading-none text-op-tan">
                    {formatCountdown(pauseWaitMs)}
                  </span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-op-tan" style={{ width: `${Math.round(pauseProgress * 100)}%` }} />
                </div>
                <p className="mt-2 text-[12px] text-white/55">La pausa dura almeno {MIN_PAUSE_MINUTES} minuti.</p>
              </div>
            )}

            {/* Azione principale */}
            {nextType && NextIcon ? (
              <button
                disabled={busy !== null || pauseLocked}
                onClick={() => handleClick(nextType)}
                className={`flex h-16 w-full items-center justify-center gap-3 rounded-2xl text-[17px] font-semibold transition-transform active:scale-[0.98] ${
                  pauseLocked
                    ? 'bg-white/10 text-white/40'
                    : 'bg-op-tan text-op-night shadow-op-action disabled:opacity-60'
                }`}
              >
                {busy === nextType ? <Loader2 className="h-5 w-5 animate-spin" /> : <NextIcon className="h-5 w-5" />}
                {EVENT_LABELS[nextType].label}
              </button>
            ) : (
              <div className="rounded-2xl bg-white/[0.06] p-4 text-center text-[14px] text-white/80">Giornata chiusa</div>
            )}

            {entries.length > 0 && totals}

            {/* Registro di oggi */}
            {entries.length > 0 && (
              <ul className="space-y-3">
                {entries.map((e) => {
                  const meta = EVENT_LABELS[e.event_type];
                  const t = new Date(e.event_at).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
                  const bad = e.site_id && e.is_at_site === false;
                  const address = addresses[e.id];
                  return (
                    <li key={e.id} className="grid grid-cols-[48px_minmax(0,1fr)] gap-x-3">
                      <span className="text-[14px] font-medium tabular-nums text-white">{t}</span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 text-[14px] text-white/85">
                          <span>{meta.short}</span>
                          {e.latitude != null && <MapPin className="h-3 w-3 text-op-tan" aria-label="Posizione registrata" />}
                          {bad && (
                            <span className="inline-flex items-center gap-1 text-[12px] text-op-warn">
                              <AlertTriangle className="h-3 w-3" />
                              Fuori cantiere ({Math.round(e.distance_from_site_m || 0)} m)
                            </span>
                          )}
                        </div>
                        {address && <div className="mt-0.5 text-[11px] leading-tight text-white/45">{address}</div>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {missing.length > 0 && entries.length > 0 && (
              <p className="text-[12px] text-white/55">
                Ancora da timbrare: {missing.map((m) => EVENT_LABELS[m].short).join(', ')}.
              </p>
            )}

            {!assignedSite && (nextType === 'arrive_site' || nextType === 'leave_site') && (
              <p className="text-[12px] text-white/55">
                Nessun cantiere assegnato oggi: se sei vicino a un cantiere attivo viene riconosciuto dalla posizione.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default TimbratureCard;
