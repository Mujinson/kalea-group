import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, View } from "react-native";

import { ActionPill, Badge, Chip, Panel } from "@/components/kalea/parts";
import { IconButton, LoadProblem, QuietNote, ScreenTitle, SkeletonRows, useTabScreenStyle } from "@/components/kalea/screen";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { listMyLeads, type ListMyLeadsOutput } from "@/lib/api.gen";
import { LEAD_TONE } from "@/lib/lead";
import { callPhone, writeEmail } from "@/lib/links";
import { space, useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

type Lead = ListMyLeadsOutput["leads"][number];

const FILTERS: readonly { value: string; label: string }[] = [
  { value: "", label: "Tutti" },
  { value: "nuovo", label: "Nuovi" },
  { value: "contattato", label: "Contattati" },
  { value: "qualificato", label: "Qualificati" },
  { value: "proposta", label: "Proposta" },
  { value: "negoziazione", label: "Negoziazione" },
  { value: "vinto", label: "Vinti" },
  { value: "perso", label: "Persi" },
];

function LeadCard({ lead }: { lead: Lead }) {
  return (
    <Panel className="gap-item">
      <Pressable accessibilityRole="button" accessibilityLabel={`Apri ${lead.name}`} onPress={() => router.push(`/lead/${lead.id}`)} className="gap-stack active:opacity-70">
        <View className="flex-row items-start justify-between gap-item">
          <Text className="flex-1 text-[17px] font-semibold leading-[22px] text-foreground">{lead.name}</Text>
          <Badge label={lead.statusLabel} tone={LEAD_TONE[lead.status] ?? "neutral"} />
        </View>
        {lead.project ? <Text className="text-[15px] leading-[20px] text-foreground">{lead.project}</Text> : null}
        {lead.place ?? lead.source ? <Text className="text-[13px] leading-[18px] text-muted-foreground">{lead.place ?? lead.source}</Text> : null}
      </Pressable>
      <View className="flex-row gap-stack">
        {lead.phone ? <ActionPill grow icon="phone" label="Chiama" tone="primary" accessibilityLabel={`Chiama ${lead.name}`} onPress={() => callPhone(lead.phone ?? "")} /> : null}
        {lead.email ? <ActionPill grow icon="envelope" label="Email" accessibilityLabel={`Scrivi a ${lead.name}`} onPress={() => writeEmail(lead.email ?? "")} /> : null}
      </View>
    </Panel>
  );
}

// I lead seguiti dal posatore-commerciale: cerca, filtra per stato, chiama con un tocco.
export default function MyLeads() {
  const c = useThemeColors();
  const screen = useTabScreenStyle();
  const { data, error, loading, refreshing, reload, refresh } = useLoad(listMyLeads, "i tuoi lead");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.leads ?? []).filter((lead) => {
      if (status && lead.status !== status) return false;
      if (!q) return true;
      return [lead.name, lead.code, lead.phone, lead.email, lead.place, lead.project].filter(Boolean).join(" ").toLowerCase().includes(q);
    });
  }, [data, search, status]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...screen, gap: space.item }}
        data={shown}
        keyExtractor={(lead) => lead.id}
        renderItem={({ item }) => <LeadCard lead={item} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.mutedForeground} />}
        ListHeaderComponent={
          <View className="gap-item">
            <ScreenTitle
              title="Lead"
              detail={data ? `${shown.length} ${shown.length === 1 ? "contatto" : "contatti"}` : "I miei contatti"}
              action={<IconButton icon="plus" label="Nuovo lead" tone="primary" onPress={() => router.push("/nuovo-lead")} />}
            />
            <Input value={search} onChangeText={setSearch} placeholder="Cerca per nome, città, telefono" accessibilityLabel="Cerca tra i lead" autoCorrect={false} returnKeyType="search" className="bg-card" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: space.stack }}>
              {FILTERS.map((f) => (
                <Chip key={f.value} label={f.label} selected={status === f.value} onPress={() => setStatus(f.value)} />
              ))}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <SkeletonRows rows={4} tall />
          ) : error ? (
            <LoadProblem message={error} onRetry={reload} />
          ) : data && data.leads.length > 0 ? (
            <QuietNote>Nessun lead con questa ricerca.</QuietNote>
          ) : (
            <View className="gap-item">
              <QuietNote>Qui compaiono i lead assegnati a te e quelli che crei.</QuietNote>
              <ActionPill icon="plus" label="Aggiungi il primo lead" tone="primary" onPress={() => router.push("/nuovo-lead")} />
            </View>
          )
        }
      />
    </KeyboardAvoidingView>
  );
}
