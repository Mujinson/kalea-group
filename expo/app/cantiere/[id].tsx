import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ActionPill, Badge, Chip, InfoRows, Panel, PanelTitle, useStackScreenStyle } from "@/components/kalea/parts";
import { IconButton, LoadProblem, QuietNote, SkeletonRows } from "@/components/kalea/screen";
import { SegmentedControl } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import {
  addSitePhoto,
  getWorkerSite,
  listSiteChat,
  listSitePhotos,
  sendSiteMessage,
  setChecklistItem,
  type GetWorkerSiteOutput,
  type ListSiteChatOutput,
  type ListSitePhotosOutput,
} from "@/lib/api.gen";
import { useAuth } from "@/lib/auth";
import { formatClock, formatHM, formatShortDate, formatWhen } from "@/lib/format";
import { success, tick } from "@/lib/haptics";
import { callPhone, openMap, openPage, openWhatsApp, writeEmail } from "@/lib/links";
import { cameraAvailable, photoProblem, takePhoto, type PhotoSourceKind } from "@/lib/photo";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

type Site = GetWorkerSiteOutput;
type Photo = ListSitePhotosOutput["photos"][number];
type Message = ListSiteChatOutput["messages"][number];
type Phase = "prima" | "durante" | "dopo";
type Tab = "ore" | "foto" | "info" | "attrezzi" | "check" | "chat";
type Item = { kind: "photo"; photo: Photo } | { kind: "message"; message: Message };

const TABS: readonly { value: Tab; label: string }[] = [
  { value: "ore", label: "Ore" },
  { value: "foto", label: "Foto" },
  { value: "info", label: "Info" },
  { value: "attrezzi", label: "Attrezzi" },
  { value: "check", label: "Checklist" },
  { value: "chat", label: "Chat" },
];
const PHASES: readonly { value: Phase; label: string }[] = [
  { value: "prima", label: "Prima" },
  { value: "durante", label: "Durante" },
  { value: "dopo", label: "Fine lavori" },
];
const PHASE_LABEL: Record<string, string> = { prima: "Prima", durante: "Durante", dopo: "Fine" };
const isTab = (v: unknown): v is Tab => TABS.some((t) => t.value === v);

function Header({ site }: { site: Site }) {
  return (
    <View className="gap-item">
      <View className="gap-inline">
        <Text accessibilityRole="header" className="text-[28px] font-bold leading-[34px] text-foreground">
          {site.title}
        </Text>
        {site.client ? <Text className="text-[17px] leading-[22px] text-muted-foreground">{site.client}</Text> : null}
        {site.place ? <Text className="text-[15px] leading-[20px] text-muted-foreground">{site.place}</Text> : null}
      </View>
      <View className="flex-row flex-wrap gap-stack">
        <Badge label={site.phase} tone="accent" />
        {site.priority ? <Badge label={`Priorità ${site.priority}`} tone={site.priority === "urgente" ? "danger" : site.priority === "alta" ? "warn" : "neutral"} /> : null}
        {site.daysLeft != null ? (
          <Badge label={site.daysLeft < 0 ? `In ritardo di ${Math.abs(site.daysLeft)} giorni` : site.daysLeft === 0 ? "Ultimo giorno" : `${site.daysLeft} giorni residui`} tone={site.daysLeft < 0 ? "danger" : "neutral"} />
        ) : null}
      </View>
      <View className="flex-row flex-wrap gap-stack">
        {site.phone ? <ActionPill icon="phone" label="Chiama" tone="primary" accessibilityLabel="Chiama il cliente" onPress={() => callPhone(site.phone ?? "")} /> : null}
        {site.place || site.latitude != null ? <ActionPill icon="location" label="Portami lì" onPress={() => openMap(site)} /> : null}
        {site.phone ? <ActionPill icon="message" label="WhatsApp" onPress={() => openWhatsApp(site.phone ?? "")} /> : null}
        {site.email ? <ActionPill icon="envelope" label="Email" onPress={() => writeEmail(site.email ?? "")} /> : null}
        <ActionPill icon="exclamationmark.triangle" label="Segnala un problema" tone="danger" onPress={() => router.push(`/segnala?site=${site.id}`)} />
      </View>
    </View>
  );
}

function HoursTab({ site }: { site: Site }) {
  const h = site.hours;
  const residue = h.estimatedHours != null ? Math.max(0, h.estimatedHours * 60 - h.totalMinutes) : null;
  return (
    <View className="gap-item">
      <Panel className="flex-row">
        {[
          { label: "Totale", value: formatHM(h.totalMinutes) },
          { label: "Oggi", value: formatHM(h.todayMinutes) },
          { label: "Residue", value: residue == null ? "n.d." : formatHM(residue) },
        ].map((f) => (
          <View key={f.label} className="flex-1 items-center">
            <Text className="text-[22px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {f.value}
            </Text>
            <Text className="text-[13px] text-muted-foreground">{f.label}</Text>
          </View>
        ))}
      </Panel>
      <Panel>
        <PanelTitle>Giornate in questo cantiere</PanelTitle>
        {h.days.length === 0 ? (
          <Text className="py-stack text-[15px] leading-[20px] text-muted-foreground">Le ore arrivano dalle timbrature della schermata Oggi: compaiono qui dopo la prima giornata in questo cantiere.</Text>
        ) : (
          <InfoRows rows={h.days.map((d) => ({ label: formatShortDate(d.date), value: formatHM(d.minutes) }))} />
        )}
      </Panel>
    </View>
  );
}

function InfoTab({ site }: { site: Site }) {
  const empty = site.info.length === 0 && !site.workerNotes && site.accessories.length === 0 && site.attachments.length === 0;
  return (
    <View className="gap-item">
      {site.workerNotes ? (
        <Panel>
          <PanelTitle>Note per gli operai</PanelTitle>
          <Text className="text-[17px] leading-[24px] text-foreground">{site.workerNotes}</Text>
        </Panel>
      ) : null}
      {site.info.map((block) => (
        <Panel key={block.title}>
          <PanelTitle>{block.title}</PanelTitle>
          <InfoRows rows={block.rows} />
        </Panel>
      ))}
      {site.accessories.length > 0 ? (
        <Panel>
          <PanelTitle>Accessori</PanelTitle>
          <InfoRows rows={site.accessories.map((a) => ({ label: a.name, value: a.quantity ?? "" }))} />
        </Panel>
      ) : null}
      {site.attachments.length > 0 ? (
        <Panel>
          <PanelTitle>Allegati</PanelTitle>
          {site.attachments.map((a, i) => (
            <Pressable
              key={a.id}
              accessibilityRole="link"
              accessibilityLabel={`Apri ${a.name}`}
              onPress={() => openPage(a.url)}
              className={i > 0 ? "min-h-[48px] flex-row items-center gap-item border-t-hairline border-border py-stack active:opacity-70" : "min-h-[48px] flex-row items-center gap-item py-stack active:opacity-70"}
            >
              <View className="flex-1">
                <Text className="text-[15px] leading-[20px] text-foreground">{a.name}</Text>
                {a.category ? <Text className="text-[13px] leading-[18px] text-muted-foreground">{a.category}</Text> : null}
              </View>
              <Text className="text-[15px] font-semibold text-primary">Apri</Text>
            </Pressable>
          ))}
        </Panel>
      ) : null}
      {empty ? <QuietNote>La direzione non ha ancora inserito informazioni per questo cantiere.</QuietNote> : null}
    </View>
  );
}

function EquipmentTab({ site }: { site: Site }) {
  const c = useThemeColors();
  const key = `kalea:attrezzi:${site.id}`;
  const [brought, setBrought] = useState<Record<string, boolean>>({});
  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (raw) setBrought(JSON.parse(raw) as Record<string, boolean>);
      })
      .catch(() => {});
  }, [key]);
  const toggle = (id: string) => {
    tick();
    const next = { ...brought, [id]: !brought[id] };
    setBrought(next);
    AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {});
  };
  if (site.equipment.length === 0) return <QuietNote>Nessuna attrezzatura richiesta per questo cantiere.</QuietNote>;
  return (
    <View className="gap-stack">
      {site.equipment.map((e) => {
        const ok = brought[e.id] === true;
        return (
          <Pressable
            key={e.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: ok }}
            accessibilityLabel={`${e.label}, ${ok ? "portato" : "mancante"}`}
            onPress={() => toggle(e.id)}
            className="min-h-[56px] flex-row items-center gap-item rounded-control bg-card px-inset py-stack active:opacity-70"
          >
            <SymbolView {...symbolProps(ok ? "checkmark.circle" : "circle")} size={24} tintColor={ok ? c.ok : c.mutedForeground} />
            <View className="flex-1">
              <Text className="text-[17px] leading-[22px] text-foreground">{e.label}</Text>
              {e.detail ? <Text className="text-[13px] leading-[18px] text-muted-foreground">{e.detail}</Text> : null}
            </View>
            <Text className={ok ? "text-[13px] font-semibold text-ok" : "text-[13px] font-semibold text-warn"}>{ok ? "Portato" : "Mancante"}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function ChecklistTab({ site, onToggle }: { site: Site; onToggle: (itemId: string, done: boolean) => void }) {
  const c = useThemeColors();
  if (site.checklist.length === 0) return <QuietNote>La direzione non ha ancora preparato una checklist per questo cantiere.</QuietNote>;
  const done = site.checklist.filter((i) => i.done).length;
  const pct = Math.round((done / site.checklist.length) * 100);
  return (
    <View className="gap-stack">
      <Panel className="gap-stack">
        <View className="flex-row items-baseline justify-between">
          <Text className="text-[15px] text-muted-foreground">Avanzamento</Text>
          <Text className="text-[17px] font-semibold text-foreground">{`${done} di ${site.checklist.length}`}</Text>
        </View>
        <View className="h-[8px] overflow-hidden rounded-full bg-secondary">
          <View className="h-[8px] rounded-full bg-ok" style={{ width: `${pct}%` }} />
        </View>
      </Panel>
      {site.checklist.map((item) => (
        <Pressable
          key={item.id}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.done }}
          onPress={() => onToggle(item.id, !item.done)}
          className="min-h-[56px] flex-row items-center gap-item rounded-control bg-card px-inset py-stack active:opacity-70"
        >
          <SymbolView {...symbolProps(item.done ? "checkmark.circle" : "circle")} size={24} tintColor={item.done ? c.ok : c.mutedForeground} />
          <Text className={item.done ? "flex-1 text-[17px] leading-[22px] text-muted-foreground line-through" : "flex-1 text-[17px] leading-[22px] text-foreground"}>{item.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// Scheda di un cantiere assegnato: ore, foto, informazioni, attrezzi, checklist e chat con la direzione.
export default function Cantiere() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { session, loading: authLoading } = useAuth();
  const params = useLocalSearchParams<{ id: string; tab?: string }>();
  const id = String(params.id);
  const [tab, setTab] = useState<Tab>(isTab(params.tab) ? params.tab : "ore");
  const [source, setSource] = useState<PhotoSourceKind>(cameraAvailable ? "camera" : "library");
  const [uploading, setUploading] = useState<Phase | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList<Item>>(null);

  const site = useLoad(() => getWorkerSite({ id }), "il cantiere");
  const photos = useLoad(() => listSitePhotos({ id }), "le foto");
  const chat = useLoad(() => listSiteChat({ id }), "la chat");
  const base = useStackScreenStyle();
  // Con la chat aperta il campo per scrivere sta sotto l'elenco e occupa lui il bordo in basso.
  const screen = tab === "chat" ? { ...base, paddingBottom: space.item } : base;

  // Mentre la chat è aperta, legge i nuovi messaggi ogni pochi secondi.
  const chatSetData = chat.setData;
  useEffect(() => {
    if (tab !== "chat") return;
    const timer = setInterval(() => {
      listSiteChat({ id })
        .then(chatSetData)
        .catch(() => {});
    }, 6000);
    return () => clearInterval(timer);
  }, [tab, id, chatSetData]);

  const messageCount = chat.data?.messages.length ?? 0;
  useEffect(() => {
    if (tab === "chat" && messageCount > 0) setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
  }, [tab, messageCount]);

  const onToggle = useCallback(
    (itemId: string, done: boolean) => {
      const before = site.data;
      if (!before) return;
      tick();
      site.setData({ ...before, checklist: before.checklist.map((i) => (i.id === itemId ? { ...i, done } : i)) });
      setChecklistItem({ id, itemId, done }).catch(() => {
        site.setData(before);
        toast.show({ message: "Spunta non salvata. Riprova." });
      });
    },
    [site, id, toast],
  );

  const onPhoto = async (phase: Phase) => {
    if (uploading) return;
    const shot = await takePhoto(source);
    if (!shot.ok) {
      const problem = photoProblem(shot.reason);
      if (problem) toast.show({ message: problem });
      return;
    }
    setUploading(phase);
    try {
      const saved = await addSitePhoto({ id, phase, imageBase64: shot.base64 });
      photos.setData({ photos: [saved, ...(photos.data?.photos ?? [])] });
      success();
      toast.show({ message: "Foto caricata" });
    } catch {
      toast.show({ message: "Foto non caricata. Controlla la connessione e riprova." });
    } finally {
      setUploading(null);
    }
  };

  const onSend = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      const sent = await sendSiteMessage({ id, text: body });
      chat.setData({ messages: [...(chat.data?.messages ?? []), sent] });
      setText("");
    } catch {
      toast.show({ message: "Messaggio non inviato. Riprova." });
    } finally {
      setSending(false);
    }
  };

  if (!authLoading && !session) return <Redirect href="/sign-in" />;

  const data: Item[] =
    tab === "foto" ? (photos.data?.photos ?? []).map((photo) => ({ kind: "photo", photo })) : tab === "chat" ? (chat.data?.messages ?? []).map((message) => ({ kind: "message", message })) : [];

  const header = (
    <View className="gap-inset pb-item">
      {site.loading ? (
        <SkeletonRows rows={3} tall />
      ) : site.error || !site.data ? (
        <LoadProblem message={site.error ?? "Non riesco a caricare il cantiere."} onRetry={site.reload} />
      ) : (
        <>
          <Header site={site.data} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: space.stack }}>
            {TABS.map((t) => (
              <Chip key={t.value} label={t.label} selected={tab === t.value} onPress={() => setTab(t.value)} />
            ))}
          </ScrollView>
          {tab === "ore" ? <HoursTab site={site.data} /> : null}
          {tab === "info" ? <InfoTab site={site.data} /> : null}
          {tab === "attrezzi" ? <EquipmentTab site={site.data} /> : null}
          {tab === "check" ? <ChecklistTab site={site.data} onToggle={onToggle} /> : null}
          {tab === "foto" ? (
            <View className="gap-item">
              {cameraAvailable ? (
                <SegmentedControl
                  options={[
                    { label: "Fotocamera", value: "camera" },
                    { label: "Galleria", value: "library" },
                  ]}
                  value={source}
                  onChange={setSource}
                />
              ) : null}
              <View className="flex-row gap-stack">
                {PHASES.map((p) => (
                  <Pressable
                    key={p.value}
                    accessibilityRole="button"
                    accessibilityLabel={`Aggiungi foto: ${p.label}`}
                    disabled={uploading != null}
                    onPress={() => void onPhoto(p.value)}
                    className="min-h-[84px] flex-1 items-center justify-center gap-inline rounded-control bg-card px-stack active:opacity-70"
                  >
                    {uploading === p.value ? <ActivityIndicator color={c.primary} /> : <SymbolView {...symbolProps("camera")} size={24} tintColor={c.primary} />}
                    <Text className="text-center text-[15px] font-semibold text-foreground">{p.label}</Text>
                  </Pressable>
                ))}
              </View>
              {photos.loading ? <SkeletonRows rows={2} tall /> : photos.error ? <LoadProblem message={photos.error} onRetry={photos.reload} /> : (photos.data?.photos.length ?? 0) === 0 ? <QuietNote>Ancora nessuna foto. Scatta la prima con i pulsanti qui sopra.</QuietNote> : null}
            </View>
          ) : null}
          {tab === "chat" ? (
            chat.loading ? (
              <SkeletonRows rows={3} />
            ) : chat.error ? (
              <LoadProblem message={chat.error} onRetry={chat.reload} />
            ) : messageCount === 0 ? (
              <QuietNote>Nessun messaggio. Scrivi tu il primo alla squadra e alla direzione.</QuietNote>
            ) : null
          ) : null}
        </>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 96 : 0}>
      <FlatList
        ref={listRef}
        key={tab === "foto" ? "grid" : "list"}
        numColumns={tab === "foto" ? 2 : 1}
        {...(tab === "foto" ? { columnWrapperStyle: { justifyContent: "space-between" as const } } : {})}
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...screen, gap: space.stack }}
        data={data}
        keyExtractor={(item) => (item.kind === "photo" ? item.photo.id : item.message.id)}
        ListHeaderComponent={header}
        refreshControl={
          <RefreshControl
            refreshing={site.refreshing}
            onRefresh={() => {
              site.refresh();
              photos.refresh();
              chat.refresh();
            }}
            tintColor={c.mutedForeground}
          />
        }
        renderItem={({ item }) =>
          item.kind === "photo" ? (
            <Pressable accessibilityRole="imagebutton" accessibilityLabel={`Foto ${item.photo.phase ? PHASE_LABEL[item.photo.phase] : ""} del ${formatWhen(item.photo.createdAt)}`} onPress={() => openPage(item.photo.url)} style={{ width: "48.8%" }} className="active:opacity-80">
              <View className="overflow-hidden rounded-control bg-secondary" style={{ aspectRatio: 1 }}>
                <Image source={{ uri: item.photo.url }} style={{ flex: 1 }} contentFit="cover" transition={150} />
                {item.photo.phase && PHASE_LABEL[item.photo.phase] ? (
                  <View className="absolute left-[6px] top-[6px] rounded-full bg-console px-stack py-[2px]">
                    <Text className="text-[13px] font-semibold text-console-foreground">{PHASE_LABEL[item.photo.phase]}</Text>
                  </View>
                ) : null}
              </View>
            </Pressable>
          ) : (
            <View className={item.message.mine ? "items-end" : "items-start"}>
              <View className={item.message.mine ? "max-w-[82%] rounded-card bg-primary px-inset py-stack" : "max-w-[82%] rounded-card bg-card px-inset py-stack"}>
                {!item.message.mine && item.message.author ? <Text className="text-[13px] font-semibold text-muted-foreground">{item.message.author}</Text> : null}
                <Text className={item.message.mine ? "text-[17px] leading-[22px] text-primary-foreground" : "text-[17px] leading-[22px] text-foreground"}>{item.message.text}</Text>
                <Text className={item.message.mine ? "text-[13px] text-primary-foreground/70" : "text-[13px] text-muted-foreground"}>{formatClock(item.message.at)}</Text>
              </View>
            </View>
          )
        }
      />
      {tab === "chat" && site.data ? (
        <View className="flex-row items-end gap-stack bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + space.item }}>
          <Input
            value={text}
            onChangeText={setText}
            placeholder="Scrivi un messaggio"
            accessibilityLabel="Messaggio per la chat del cantiere"
            multiline
            className="max-h-[120px] flex-1 bg-card"
          />
          <IconButton icon="paperplane" label="Invia messaggio" tone="primary" disabled={sending || !text.trim()} onPress={() => void onSend()} />
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}
