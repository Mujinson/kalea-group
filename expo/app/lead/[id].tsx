import { Redirect, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, View } from "react-native";

import { ActionPill, Badge, Chip, InfoRows, Panel, PanelTitle, useStackScreenStyle } from "@/components/kalea/parts";
import { LoadProblem, SkeletonRows } from "@/components/kalea/screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { addLeadActivity, getMyLead, setMyLeadStatus } from "@/lib/api.gen";
import { useAuth } from "@/lib/auth";
import { formatWhen } from "@/lib/format";
import { success } from "@/lib/haptics";
import { LEAD_STATUSES, LEAD_TONE, type LeadStatusValue } from "@/lib/lead";
import { callPhone, openPage, writeEmail } from "@/lib/links";
import { space, useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

type Kind = "note" | "call" | "email" | "whatsapp" | "meeting";
const KINDS: readonly { value: Kind; label: string }[] = [
  { value: "note", label: "Nota" },
  { value: "call", label: "Chiamata" },
  { value: "email", label: "Email" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "meeting", label: "Incontro" },
];

// Scheda di un lead: contatti, stato, e la cronologia di quello che è stato fatto.
export default function LeadDetail() {
  const c = useThemeColors();
  const screen = useStackScreenStyle();
  const toast = useToast();
  const { session, loading: authLoading } = useAuth();
  const id = String(useLocalSearchParams<{ id: string }>().id);
  const { data: lead, error, loading, refreshing, reload, refresh, setData } = useLoad(() => getMyLead({ id }), "il lead");
  const [kind, setKind] = useState<Kind>("note");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  if (!authLoading && !session) return <Redirect href="/sign-in" />;

  const changeStatus = (status: LeadStatusValue) => {
    if (!lead || lead.status === status) return;
    const before = lead;
    const label = LEAD_STATUSES.find((s) => s.value === status)?.label ?? status;
    // Subito sullo schermo; se il salvataggio non riesce torna com'era.
    setData({ ...lead, status, statusLabel: label });
    setMyLeadStatus({ id, status })
      .then((updated) => {
        setData(updated);
        success();
        const previous = LEAD_STATUSES.find((s) => s.value === before.status)?.value;
        toast.show({
          message: `Stato: ${label}`,
          ...(previous ? { action: { label: "Annulla", onPress: () => void setMyLeadStatus({ id, status: previous }).then(setData).catch(() => refresh()) } } : {}),
        });
      })
      .catch(() => {
        setData(before);
        toast.show({ message: "Stato non salvato. Riprova." });
      });
  };

  const addActivity = async () => {
    const text = note.trim();
    if (!text || saving) return;
    setSaving(true);
    try {
      setData(await addLeadActivity({ id, kind, text }));
      setNote("");
      success();
    } catch {
      toast.show({ message: "Attività non salvata. Riprova." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 96 : 0}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...screen, gap: space.item }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.mutedForeground} />}
      >
        {loading ? (
          <SkeletonRows rows={4} tall />
        ) : error || !lead ? (
          <LoadProblem message={error ?? "Non riesco a caricare il lead."} onRetry={reload} />
        ) : (
          <>
            <View className="gap-stack pb-stack">
              <Text accessibilityRole="header" className="text-[28px] font-bold leading-[34px] text-foreground">
                {lead.name}
              </Text>
              {lead.project ? <Text className="text-[17px] leading-[22px] text-muted-foreground">{lead.project}</Text> : null}
              {lead.place ? <Text className="text-[15px] leading-[20px] text-muted-foreground">{lead.place}</Text> : null}
              <Badge label={lead.statusLabel} tone={LEAD_TONE[lead.status] ?? "neutral"} />
              <View className="flex-row gap-stack pt-stack">
                {lead.phone ? <ActionPill grow icon="phone" label="Chiama" tone="primary" onPress={() => callPhone(lead.phone ?? "")} /> : null}
                {lead.email ? <ActionPill grow icon="envelope" label="Email" onPress={() => writeEmail(lead.email ?? "")} /> : null}
              </View>
            </View>

            <Panel>
              <PanelTitle>Cambia stato</PanelTitle>
              <View className="flex-row flex-wrap gap-stack">
                {LEAD_STATUSES.map((s) => (
                  <Chip key={s.value} label={s.label} selected={lead.status === s.value} onPress={() => changeStatus(s.value)} />
                ))}
              </View>
            </Panel>

            {lead.details.length > 0 || lead.code || lead.source ? (
              <Panel>
                <PanelTitle>Contatto</PanelTitle>
                <InfoRows
                  rows={[
                    ...lead.details.filter((d) => d.label !== "Sito"),
                    ...(lead.code ? [{ label: "Codice", value: lead.code }] : []),
                    ...(lead.source ? [{ label: "Origine", value: lead.source }] : []),
                  ]}
                />
                {lead.details
                  .filter((d) => d.label === "Sito")
                  .map((d) => (
                    <View key={d.label} className="pt-stack">
                      <ActionPill icon="globe" label="Apri il sito" onPress={() => openPage(/^https?:\/\//.test(d.value) ? d.value : `https://${d.value}`)} />
                    </View>
                  ))}
              </Panel>
            ) : null}

            {lead.siteAddress ? (
              <Panel>
                <PanelTitle>Cantiere</PanelTitle>
                <Text className="text-[17px] leading-[22px] text-foreground">{lead.siteAddress}</Text>
              </Panel>
            ) : null}

            {lead.message ? (
              <Panel>
                <PanelTitle>Richiesta</PanelTitle>
                <Text className="text-[17px] leading-[24px] text-foreground">{lead.message}</Text>
              </Panel>
            ) : null}

            <Panel className="gap-item">
              <PanelTitle>Cronologia</PanelTitle>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: space.stack }}>
                {KINDS.map((k) => (
                  <Chip key={k.value} label={k.label} selected={kind === k.value} onPress={() => setKind(k.value)} />
                ))}
              </ScrollView>
              <Input value={note} onChangeText={setNote} placeholder="Es. chiamato, richiama domani" accessibilityLabel="Testo dell'attività" multiline className="min-h-[72px]" />
              <Button disabled={saving || !note.trim()} onPress={() => void addActivity()} className={saving || !note.trim() ? "opacity-50" : ""}>
                {saving ? "Salvataggio" : "Aggiungi"}
              </Button>
              {lead.activities.length === 0 ? (
                <Text className="text-[15px] text-muted-foreground">Ancora nessuna attività registrata.</Text>
              ) : (
                lead.activities.map((a) => (
                  <View key={a.id} className="gap-inline border-t-hairline border-border pt-item">
                    <View className="flex-row justify-between gap-item">
                      <Text className="flex-1 text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">{a.kind}</Text>
                      <Text className="text-[13px] text-muted-foreground">{formatWhen(a.at)}</Text>
                    </View>
                    {a.title ? <Text className="text-[15px] font-semibold leading-[20px] text-foreground">{a.title}</Text> : null}
                    {a.text ? <Text className="text-[15px] leading-[20px] text-foreground">{a.text}</Text> : null}
                  </View>
                ))
              )}
            </Panel>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
