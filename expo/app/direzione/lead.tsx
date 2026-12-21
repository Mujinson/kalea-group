import { Linking, RefreshControl, SectionList, View } from "react-native";

import { IconButton, LoadProblem, QuietNote, ScreenTitle, SectionTitle, SkeletonRows, useTabScreenStyle } from "@/components/kalea/screen";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { listLeads, setLeadContacted, type ListLeadsOutput } from "@/lib/api.gen";
import { formatWhen } from "@/lib/format";
import { success } from "@/lib/haptics";
import { useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

type Lead = ListLeadsOutput["urgent"][number];

const STATUS_LABEL: Record<string, string> = { nuovo: "Nuovo", contattato: "Contattato", proposta: "Proposta", negoziazione: "Trattativa", vinto: "Vinto", perso: "Perso" };

function LeadRow({ lead, urgent, first, onContacted }: { lead: Lead; urgent: boolean; first: boolean; onContacted: (lead: Lead) => void }) {
  const phone = lead.phone?.replace(/[^\d+]/g, "");
  return (
    <View className={first ? "flex-row items-center gap-item py-item" : "flex-row items-center gap-item border-t-hairline border-border py-item"}>
      <View className="flex-1 gap-inline">
        <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{lead.name}</Text>
        {lead.request ? (
          <Text numberOfLines={2} className="text-[15px] leading-[20px] text-muted-foreground">
            {lead.request}
          </Text>
        ) : null}
        {urgent && lead.timing ? <Text className="text-[13px] font-semibold leading-[18px] text-warn">{`Richiamare: ${lead.timing}`}</Text> : null}
        <Text className="text-[13px] leading-[18px] text-muted-foreground">
          {[lead.city, formatWhen(lead.createdAt), urgent ? null : (STATUS_LABEL[lead.status] ?? lead.status)].filter(Boolean).join(", ")}
        </Text>
      </View>
      <View className="flex-row gap-stack">
        {urgent ? <IconButton icon="checkmark" label={`Segna ${lead.name} come contattato`} onPress={() => onContacted(lead)} /> : null}
        {phone ? (
          <IconButton icon="phone" label={`Chiama ${lead.name}`} tone="primary" onPress={() => void Linking.openURL(`tel:${phone}`)} />
        ) : lead.email ? (
          <IconButton icon="envelope" label={`Scrivi a ${lead.name}`} tone="primary" onPress={() => void Linking.openURL(`mailto:${lead.email}`)} />
        ) : null}
      </View>
    </View>
  );
}

// Chi richiamare: prima chi ha chiesto di essere ricontattato, poi gli ultimi arrivi.
export default function Leads() {
  const c = useThemeColors();
  const screen = useTabScreenStyle();
  const toast = useToast();
  const { data, error, loading, refreshing, reload, refresh, setData } = useLoad(listLeads, "i contatti");

  const onContacted = (lead: Lead) => {
    if (!data) return;
    const before = data;
    // Subito via dall'elenco urgente; se il salvataggio non riesce torna dov'era.
    setData({ urgent: data.urgent.filter((l) => l.id !== lead.id), recent: [{ ...lead, status: "contattato" }, ...data.recent] });
    success();
    setLeadContacted({ id: lead.id, contacted: true })
      .then(() =>
        toast.show({
          message: `${lead.name} segnato come contattato`,
          action: {
            label: "Annulla",
            onPress: () => {
              setData(before);
              setLeadContacted({ id: lead.id, contacted: false }).catch(() => refresh());
            },
          },
        }),
      )
      .catch(() => {
        setData(before);
        toast.show({ message: "Non salvato. Riprova." });
      });
  };

  const sections = data
    ? [
        { title: "Da richiamare subito", urgent: true, data: data.urgent },
        { title: "Ultimi arrivi", urgent: false, data: data.recent },
      ]
    : [];

  return (
    <SectionList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={screen}
      stickySectionHeadersEnabled={false}
      sections={sections}
      keyExtractor={(lead) => lead.id}
      renderItem={({ item, index, section }) => <LeadRow lead={item} urgent={section.urgent} first={index === 0} onContacted={onContacted} />}
      renderSectionHeader={({ section }) => <SectionTitle count={section.data.length}>{section.title}</SectionTitle>}
      renderSectionFooter={({ section }) =>
        section.data.length === 0 ? <QuietNote>{section.urgent ? "Nessuno aspetta una chiamata." : "Nessun contatto arrivato."}</QuietNote> : null
      }
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.mutedForeground} />}
      ListHeaderComponent={
        <View>
          <ScreenTitle title="Lead" detail="Chiamata con un tocco" />
          {loading ? <SkeletonRows rows={5} /> : error ? <LoadProblem message={error} onRetry={reload} /> : null}
        </View>
      }
    />
  );
}
