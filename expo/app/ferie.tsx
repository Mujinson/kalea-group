import { Redirect } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, RefreshControl, View } from "react-native";

import { Badge, Chip, FieldLabel, Panel, useStackScreenStyle } from "@/components/kalea/parts";
import { LoadProblem, QuietNote, SectionTitle, SkeletonRows } from "@/components/kalea/screen";
import { DateField } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { listTimeOff, requestTimeOff, type ListTimeOffOutput } from "@/lib/api.gen";
import { useAuth } from "@/lib/auth";
import { formatShortDate } from "@/lib/format";
import { success } from "@/lib/haptics";
import { space, useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

type TimeOff = ListTimeOffOutput["requests"][number];
type Kind = "ferie" | "malattia" | "permesso" | "indisponibile";
const KINDS: readonly { value: Kind; label: string }[] = [
  { value: "ferie", label: "Ferie" },
  { value: "malattia", label: "Malattia" },
  { value: "permesso", label: "Permesso" },
  { value: "indisponibile", label: "Indisponibile" },
];
const STATUS = { pending: { label: "In attesa", tone: "warn" }, approved: { label: "Approvata", tone: "ok" }, rejected: { label: "Rifiutata", tone: "danger" } } as const;
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function RequestRow({ item }: { item: TimeOff }) {
  const status = item.status in STATUS ? STATUS[item.status as keyof typeof STATUS] : { label: "In attesa", tone: "neutral" as const };
  return (
    <Panel className="gap-inline">
      <View className="flex-row items-start justify-between gap-item">
        <View className="flex-1">
          <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{item.kindLabel}</Text>
          <Text className="text-[15px] leading-[20px] text-muted-foreground">{item.start === item.end ? formatShortDate(item.start) : `${formatShortDate(item.start)} – ${formatShortDate(item.end)}`}</Text>
        </View>
        <Badge label={status.label} tone={status.tone} />
      </View>
      {item.decisionNote ? <Text className="text-[15px] leading-[20px] text-foreground">{item.decisionNote}</Text> : null}
    </Panel>
  );
}

// Richiesta di ferie, malattia o permesso, con lo storico e la risposta della direzione.
export default function Ferie() {
  const c = useThemeColors();
  const screen = useStackScreenStyle();
  const toast = useToast();
  const { session, loading: authLoading } = useAuth();
  const { data, error, loading, refreshing, reload, refresh, setData } = useLoad(listTimeOff, "le tue richieste");
  const [kind, setKind] = useState<Kind>("ferie");
  const [start, setStart] = useState(() => new Date());
  const [end, setEnd] = useState(() => new Date());
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  if (!authLoading && !session) return <Redirect href="/sign-in" />;

  const pickStart = (d: Date) => {
    setStart(d);
    if (dayKey(end) < dayKey(d)) setEnd(d);
  };
  const invalid = dayKey(end) < dayKey(start);

  const submit = async () => {
    if (invalid || saving) return;
    setSaving(true);
    try {
      const created = await requestTimeOff({ kind, start: dayKey(start), end: dayKey(end), ...(note.trim() ? { note: note.trim() } : {}) });
      setData({ requests: [created, ...(data?.requests ?? [])] });
      setNote("");
      success();
      toast.show({ message: "Richiesta inviata alla direzione" });
    } catch {
      toast.show({ message: "Richiesta non inviata. Riprova." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 96 : 0}>
      <FlatList
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...screen, gap: space.item }}
        data={data?.requests ?? []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RequestRow item={item} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.mutedForeground} />}
        ListHeaderComponent={
          <View>
            <Panel className="gap-item">
              <View>
                <FieldLabel>Tipologia</FieldLabel>
                <View className="flex-row flex-wrap gap-stack">
                  {KINDS.map((k) => (
                    <Chip key={k.value} label={k.label} selected={kind === k.value} onPress={() => setKind(k.value)} />
                  ))}
                </View>
              </View>
              <View>
                <DateField label="Dal" value={start} onChange={pickStart} />
                <DateField label="Al" value={end} onChange={setEnd} />
                {invalid ? <Text className="text-[15px] leading-[20px] text-destructive">La data di fine viene prima dell'inizio.</Text> : null}
              </View>
              <View>
                <FieldLabel>Note (facoltative)</FieldLabel>
                <Input value={note} onChangeText={setNote} placeholder="Motivo o dettagli" accessibilityLabel="Note per la direzione" multiline className="min-h-[72px]" />
              </View>
              <Button disabled={saving || invalid} onPress={() => void submit()} className={invalid ? "min-h-[52px] opacity-50" : "min-h-[52px]"}>
                {saving ? "Invio in corso" : "Invia richiesta"}
              </Button>
            </Panel>
            <SectionTitle>Le mie richieste</SectionTitle>
          </View>
        }
        ListEmptyComponent={loading ? <SkeletonRows rows={2} /> : error ? <LoadProblem message={error} onRetry={reload} /> : <QuietNote>Non hai ancora inviato richieste.</QuietNote>}
      />
    </KeyboardAvoidingView>
  );
}
