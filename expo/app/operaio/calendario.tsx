import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, RefreshControl, SectionList, View } from "react-native";

import { LoadProblem, QuietNote, ScreenTitle, SectionTitle, SkeletonRows, useTabScreenStyle } from "@/components/kalea/screen";
import { Text } from "@/components/ui/Text";
import { listWorkerSites, type ListWorkerSitesOutput } from "@/lib/api.gen";
import { formatShortDate } from "@/lib/format";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

type Site = ListWorkerSitesOutput["sites"][number];

const WEEKDAYS = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
const dayOf = (date: string | null) => (date ? new Date(`${date}T12:00:00`) : null);

function Row({ site, first }: { site: Site; first: boolean }) {
  const c = useThemeColors();
  const start = dayOf(site.start);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Apri ${site.title}`}
      onPress={() => router.push(`/cantiere/${site.id}`)}
      className={first ? "flex-row items-center gap-inset py-item active:opacity-70" : "flex-row items-center gap-inset border-t-hairline border-border py-item active:opacity-70"}
    >
      <View className="w-[52px] items-center">
        {start ? (
          <>
            <Text className="text-[13px] uppercase text-muted-foreground">{WEEKDAYS[start.getDay()]}</Text>
            <Text className="text-[22px] font-semibold leading-[28px] text-foreground">{start.getDate()}</Text>
          </>
        ) : (
          <SymbolView {...symbolProps("calendar")} size={24} tintColor={c.mutedForeground} />
        )}
      </View>
      <View className="flex-1">
        <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{site.title}</Text>
        <Text className="text-[15px] leading-[20px] text-muted-foreground">
          {site.start ? (site.end && site.end !== site.start ? `${formatShortDate(site.start)} – ${formatShortDate(site.end)}` : formatShortDate(site.start)) : "Date da definire"}
        </Text>
        {site.place ? <Text className="text-[13px] leading-[18px] text-muted-foreground">{site.place}</Text> : null}
      </View>
      <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
    </Pressable>
  );
}

// Il calendario dell'operaio: i cantieri in corso e quelli che arrivano, in ordine di data.
export default function Calendario() {
  const c = useThemeColors();
  const screen = useTabScreenStyle();
  const { data, error, loading, refreshing, reload, refresh } = useLoad(listWorkerSites, "il calendario");
  const sites = data?.sites ?? [];
  const sections = data
    ? [
        { title: "In corso", empty: "Nessun cantiere in corso oggi.", data: sites.filter((site) => site.when === "oggi") },
        { title: "In arrivo", empty: "Nessun cantiere in programma.", data: sites.filter((site) => site.when === "in_arrivo") },
      ]
    : [];
  return (
    <SectionList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={screen}
      stickySectionHeadersEnabled={false}
      sections={sections}
      keyExtractor={(site) => site.id}
      renderItem={({ item, index }) => <Row site={item} first={index === 0} />}
      renderSectionHeader={({ section }) => <SectionTitle count={section.data.length}>{section.title}</SectionTitle>}
      renderSectionFooter={({ section }) => (section.data.length === 0 ? <QuietNote>{section.empty}</QuietNote> : null)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.mutedForeground} />}
      ListHeaderComponent={
        <View>
          <ScreenTitle title="Calendario" detail="Prossimi e attivi" />
          {loading ? <SkeletonRows rows={4} /> : error ? <LoadProblem message={error} onRetry={reload} /> : null}
        </View>
      }
    />
  );
}
