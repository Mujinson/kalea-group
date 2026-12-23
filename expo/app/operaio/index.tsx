import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from "react-native";

import { ActionPill, Panel } from "@/components/kalea/parts";
import { IconButton, LoadProblem, ScreenTitle, SectionTitle, SkeletonRows, useTabScreenStyle } from "@/components/kalea/screen";
import { isStage, STAGE_ICON, STAGE_LABEL, STAGE_SHORT, STAGE_STATUS, StageTrack, type Stage } from "@/components/kalea/stages";
import { useNow } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ApiError, getWorkerDay, listMyLeads, listNotifications, listWorkerSites, recordTimeEntry, type GetWorkerDayOutput } from "@/lib/api.gen";
import { useAuth } from "@/lib/auth";
import { firstName, formatClock, formatCountdown, formatHM, formatLongDate, greeting, monthName } from "@/lib/format";
import { success, tick } from "@/lib/haptics";
import { callPhone, openMap, openPage } from "@/lib/links";
import { askLocation, markLocationAskedToday, readStampPosition, shouldExplainLocationToday } from "@/lib/location";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 items-center">
      <Text className="text-[17px] font-semibold text-console-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
      <Text className="text-[13px] text-console-muted">{label}</Text>
    </View>
  );
}

function Totals({ day }: { day: GetWorkerDayOutput }) {
  return (
    <View className="flex-row rounded-control bg-console-foreground/5 py-item">
      <Figure label="Cantiere" value={formatHM(day.siteMinutes)} />
      <Figure label="Viaggio" value={formatHM(day.travelMinutes)} />
      <Figure label="Pausa" value={formatHM(day.pauseMinutes)} />
    </View>
  );
}

// La giornata dell'operaio: una sola cosa da fare, la prossima timbratura.
export default function Oggi() {
  const c = useThemeColors();
  const screen = useTabScreenStyle();
  const toast = useToast();
  const { data: day, error, loading, refreshing, reload, refresh, setData } = useLoad(getWorkerDay, "la tua giornata");
  const { hybrid, quoteUrl, name } = useAuth();
  const who = firstName(name);
  // Il resto della giornata: cantieri di oggi, avvisi e (per l'ibrido) i lead. Se non arrivano, la timbratura resta usabile.
  const extras = useLoad(async () => {
    const [sites, notes, leads] = await Promise.all([
      listWorkerSites().catch(() => null),
      listNotifications().catch(() => null),
      hybrid ? listMyLeads().catch(() => null) : Promise.resolve(null),
    ]);
    return { sites: sites?.sites.filter((site) => site.when === "oggi") ?? [], unread: notes?.unread ?? 0, leads: leads?.leads.slice(0, 5) ?? [] };
  }, "i cantieri di oggi");
  // Il profilo arriva dopo la prima lettura: quando si sa che è un ibrido, si leggono anche i suoi lead.
  const reloadExtras = extras.refresh;
  useEffect(() => {
    if (hybrid) reloadExtras();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hybrid]);
  const [busy, setBusy] = useState(false);
  const stamping = useRef(false);
  // Spiegazione della posizione: compare da sola all'apertura, al massimo una volta al giorno, mai dentro una timbratura.
  const [primer, setPrimer] = useState(false);
  useEffect(() => {
    let live = true;
    void shouldExplainLocationToday().then((show) => {
      if (live && show) setPrimer(true);
    });
    return () => {
      live = false;
    };
  }, []);

  const next: Stage | null = day && isStage(day.nextEvent) ? day.nextEvent : null;
  const allowedAt = next === "pause_end" && day?.pauseEndAllowedAt ? new Date(day.pauseEndAllowedAt).getTime() : null;
  const now = useNow(allowedAt ? "second" : "minute");
  const minPauseMs = (day?.minPauseMinutes ?? 15) * 60_000;
  // Il tetto copre un orologio del telefono leggermente indietro rispetto al server.
  const waitMs = allowedAt ? Math.min(Math.max(0, allowedAt - now.getTime()), minPauseMs) : 0;
  const locked = waitMs > 0;

  const last = day && day.entries.length ? day.entries[day.entries.length - 1] : undefined;
  const lastStage = last && isStage(last.type) ? last.type : null;
  const sinceMin = last ? Math.max(0, Math.floor((now.getTime() - new Date(last.at).getTime()) / 60_000)) : 0;

  // Un tocco, una timbratura: la posizione si legge da sola, senza altre domande.
  const onPress = async () => {
    if (!next || locked || stamping.current) return;
    const stage = next;
    stamping.current = true;
    setBusy(true);
    setPrimer(false);
    tick();
    try {
      const position = await readStampPosition();
      const updated = await recordTimeEntry({ eventType: stage, ...(position ?? {}) });
      setData(updated);
      success();
      toast.show({
        message: updated.dayClosed ? `Per oggi è tutto. ${updated.farewell}!` : position ? `Timbrato: ${STAGE_SHORT[stage]}` : `Timbrato senza posizione: ${STAGE_SHORT[stage]}`,
      });
    } catch (e) {
      const body = e instanceof ApiError ? JSON.stringify(e.body ?? "") : "";
      if (body.includes("PAUSA_MINIMA")) toast.show({ message: `La pausa dura almeno ${day?.minPauseMinutes ?? 15} minuti` });
      else if (body.includes("TAPPA_NON_ATTESA")) toast.show({ message: "Timbratura già registrata" });
      else toast.show({ message: "Timbratura non salvata. Riprova." });
      refresh();
    } finally {
      stamping.current = false;
      setBusy(false);
    }
  };

  const onPrimerContinue = async () => {
    setPrimer(false);
    markLocationAskedToday();
    await askLocation();
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={screen}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            refresh();
            extras.refresh();
          }}
          tintColor={c.mutedForeground}
        />
      }
    >
      <ScreenTitle
        eyebrow={who ? `${greeting(now)},` : undefined}
        title={who ?? greeting(now)}
        detail={formatLongDate(now)}
        action={
          <View>
            <IconButton icon="bell" label={extras.data?.unread ? `Avvisi, ${extras.data.unread} da leggere` : "Avvisi"} onPress={() => router.push("/notifiche")} />
            {extras.data?.unread ? <View pointerEvents="none" className="absolute right-[2px] top-[2px] h-[12px] w-[12px] rounded-full border-2 border-background bg-destructive" /> : null}
          </View>
        }
      />

      {loading ? (
        <SkeletonRows rows={3} tall />
      ) : error || !day ? (
        <LoadProblem message={error ?? "Non riesco a caricare la tua giornata."} onRetry={reload} />
      ) : (
        <>
          <View className="gap-margin rounded-hero bg-console p-margin" accessibilityLabel="Timbratura di oggi">
            {day.dayClosed ? (
              <View className="items-center gap-item py-inset">
                <View className="h-[64px] w-[64px] items-center justify-center rounded-full border border-tan">
                  <SymbolView {...symbolProps("moon")} size={28} tintColor={c.tan} />
                </View>
                <Text className="text-[22px] font-semibold leading-[28px] text-console-foreground">Per oggi è tutto</Text>
                <Text className="text-[15px] text-console-muted">Ti auguriamo una buona serata.</Text>
                <Text className="text-[17px] font-semibold text-tan">{day.farewell}</Text>
              </View>
            ) : (
              <>
                <View className="flex-row items-end justify-between gap-item">
                  <View className="flex-1">
                    <Text className="text-[15px] font-semibold text-tan">{lastStage ? STAGE_STATUS[lastStage] : "Pronto a partire"}</Text>
                    <Text className="text-[13px] leading-[18px] text-console-muted">
                      {last ? (sinceMin < 1 ? "da adesso" : `da ${formatHM(sinceMin)}`) : "Timbra la partenza quando esci di casa"}
                    </Text>
                  </View>
                  <Text
                    accessibilityLabel={`Ora attuale ${formatClock(now)}`}
                    className="text-[48px] font-light leading-[56px] text-console-foreground"
                    style={{ fontVariant: ["tabular-nums"] }}
                  >
                    {formatClock(now)}
                  </Text>
                </View>

                <StageTrack done={day.entries.map((e) => e.type)} next={next} />

                {locked ? (
                  <View accessibilityLiveRegion="polite" className="gap-stack rounded-control bg-console-foreground/5 p-inset">
                    <View className="flex-row items-baseline justify-between gap-item">
                      <Text className="flex-1 text-[15px] text-console-muted">Fine pausa disponibile tra</Text>
                      <Text className="text-[28px] font-semibold leading-[34px] text-tan" style={{ fontVariant: ["tabular-nums"] }}>
                        {formatCountdown(waitMs)}
                      </Text>
                    </View>
                    <View className="h-[6px] overflow-hidden rounded-full bg-console-foreground/10">
                      <View className="h-[6px] rounded-full bg-tan" style={{ width: `${Math.round((1 - waitMs / minPauseMs) * 100)}%` }} />
                    </View>
                    <Text className="text-[13px] text-console-muted">La pausa dura almeno {day.minPauseMinutes} minuti.</Text>
                  </View>
                ) : null}

                {primer ? (
                  <View className="gap-item rounded-control bg-console-foreground/5 p-inset">
                    <Text className="text-[17px] font-semibold text-console-foreground">Posizione per le timbrature</Text>
                    <Text className="text-[15px] leading-[20px] text-console-muted">
                      Attivala adesso e per tutta la giornata non te la chiediamo più. Kalēa legge dove sei solo nel momento in cui timbri, per riconoscere il cantiere.
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => void onPrimerContinue()}
                      className="min-h-[48px] items-center justify-center rounded-control border border-tan active:opacity-70"
                    >
                      <Text className="text-[17px] font-semibold text-tan">Attiva la posizione</Text>
                    </Pressable>
                  </View>
                ) : null}

                {next ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: busy || locked, busy }}
                    disabled={busy || locked}
                    onPress={() => void onPress()}
                    className={
                      locked
                        ? "min-h-[64px] flex-row items-center justify-center gap-item rounded-control bg-console-foreground/10 px-inset"
                        : "min-h-[64px] flex-row items-center justify-center gap-item rounded-control bg-tan px-inset active:opacity-85"
                    }
                  >
                    {busy ? <ActivityIndicator color={c.console} /> : <SymbolView {...symbolProps(STAGE_ICON[next])} size={22} tintColor={locked ? c.consoleMuted : c.console} />}
                    <Text className={locked ? "text-[17px] font-semibold text-console-muted" : "text-[17px] font-semibold text-console"}>{STAGE_LABEL[next]}</Text>
                  </Pressable>
                ) : null}
              </>
            )}
            <Totals day={day} />
          </View>

          {(extras.data?.sites.length ?? 0) > 0 ? (
            <>
              <SectionTitle>I miei cantieri di oggi</SectionTitle>
              <View className="gap-item">
                {extras.data?.sites.map((site) => (
                  <Panel key={site.id} className="gap-item">
                    <Pressable accessibilityRole="button" accessibilityLabel={`Apri ${site.title}`} onPress={() => router.push(`/cantiere/${site.id}`)} className="flex-row items-center gap-item active:opacity-70">
                      <View className="flex-1">
                        <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{site.client ?? site.title}</Text>
                        {site.place ? <Text className="text-[15px] leading-[20px] text-muted-foreground">{site.place}</Text> : null}
                        {site.product ? <Text className="text-[15px] leading-[20px] text-muted-foreground">{site.product}</Text> : null}
                      </View>
                      <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
                    </Pressable>
                    <View className="flex-row flex-wrap gap-stack">
                      {site.clientPhone ? <ActionPill icon="phone" label="Chiama" tone="primary" accessibilityLabel={`Chiama il cliente di ${site.title}`} onPress={() => callPhone(site.clientPhone ?? "")} /> : null}
                      {site.place || site.latitude != null ? <ActionPill icon="location" label="Portami lì" onPress={() => openMap(site)} /> : null}
                      <ActionPill icon="camera" label="Foto" onPress={() => router.push(`/cantiere/${site.id}?tab=foto`)} />
                      <ActionPill icon="message" label="Chat" onPress={() => router.push(`/cantiere/${site.id}?tab=chat`)} />
                    </View>
                  </Panel>
                ))}
              </View>
            </>
          ) : day.site ? (
            <>
              <SectionTitle>Cantiere di oggi</SectionTitle>
              <Pressable accessibilityRole="button" onPress={() => router.push(`/cantiere/${day.site?.id}`)} className="flex-row items-center gap-item rounded-card bg-card p-inset active:opacity-70">
                <View className="flex-1">
                  <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{day.site.title}</Text>
                  {day.site.place ? <Text className="text-[15px] leading-[20px] text-muted-foreground">{day.site.place}</Text> : null}
                </View>
                <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
              </Pressable>
            </>
          ) : null}

          {quoteUrl ? (
            <View className="pt-group">
              <ActionPill icon="doc.text" label="Crea preventivo" accessibilityLabel="Crea preventivo sul CRM" onPress={() => openPage(quoteUrl)} />
            </View>
          ) : null}

          {(extras.data?.leads.length ?? 0) > 0 ? (
            <>
              <SectionTitle>Lead assegnati a me</SectionTitle>
              <View className="rounded-card bg-card px-inset">
                {extras.data?.leads.map((lead, i) => (
                  <Pressable
                    key={lead.id}
                    accessibilityRole="button"
                    onPress={() => router.push(`/lead/${lead.id}`)}
                    className={i > 0 ? "min-h-[56px] flex-row items-center gap-item border-t-hairline border-border py-stack active:opacity-70" : "min-h-[56px] flex-row items-center gap-item py-stack active:opacity-70"}
                  >
                    <View className="flex-1">
                      <Text className="text-[17px] leading-[22px] text-foreground">{lead.name}</Text>
                      {lead.project ?? lead.place ? <Text className="text-[13px] leading-[18px] text-muted-foreground">{lead.project ?? lead.place}</Text> : null}
                    </View>
                    <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}

          <SectionTitle>{`Ore di ${monthName(now)}`}</SectionTitle>
          <View className="flex-row rounded-card bg-card py-inset">
            <View className="flex-1 items-center">
              <Text className="text-[22px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {formatHM(day.month.siteMinutes)}
              </Text>
              <Text className="text-[13px] text-muted-foreground">In cantiere</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-[22px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {formatHM(day.month.travelMinutes)}
              </Text>
              <Text className="text-[13px] text-muted-foreground">Di guida</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-[22px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {day.month.days}
              </Text>
              <Text className="text-[13px] text-muted-foreground">Giornate</Text>
            </View>
          </View>

          {day.entries.length > 0 ? (
            <>
              <SectionTitle>Registro di oggi</SectionTitle>
              <View className="rounded-card bg-card px-inset">
                {day.entries.map((entry, i) => (
                  <View key={entry.id} className={i > 0 ? "min-h-[52px] flex-row items-center gap-item border-t-hairline border-border py-stack" : "min-h-[52px] flex-row items-center gap-item py-stack"}>
                    <Text className="w-[52px] text-[17px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                      {formatClock(entry.at)}
                    </Text>
                    <View className="flex-1">
                      <Text className="text-[17px] leading-[22px] text-foreground">{isStage(entry.type) ? STAGE_SHORT[entry.type] : "Timbratura"}</Text>
                      {entry.atSite === false ? (
                        <Text className="text-[13px] leading-[18px] text-warn">Fuori cantiere</Text>
                      ) : !entry.hasPosition ? (
                        <Text className="text-[13px] leading-[18px] text-muted-foreground">Senza posizione</Text>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            </>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}
