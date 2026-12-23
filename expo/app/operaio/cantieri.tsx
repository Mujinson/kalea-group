import { router } from "expo-router";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { LoadProblem, QuietNote, ScreenTitle, SkeletonRows, useTabScreenStyle } from "@/components/kalea/screen";
import { Text } from "@/components/ui/Text";
import { listWorkerSites, type ListWorkerSitesOutput } from "@/lib/api.gen";
import { formatShortDate } from "@/lib/format";
import { openMap } from "@/lib/links";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";
import { cn } from "@/lib/utils";

type Site = ListWorkerSitesOutput["sites"][number];

const WHEN: Record<string, string> = { oggi: "In corso", in_arrivo: "In arrivo", concluso: "Concluso" };

function SiteCard({ site }: { site: Site }) {
  const c = useThemeColors();
  const period = site.start ? (site.end && site.end !== site.start ? `${formatShortDate(site.start)} – ${formatShortDate(site.end)}` : formatShortDate(site.start)) : "Date da definire";
  const canNavigate = site.place != null || site.latitude != null;
  const live = site.when === "oggi";
  const open = () => router.push(`/cantiere/${site.id}`);
  return (
    <View className={cn("gap-inset rounded-card border-hairline bg-card p-inset", live ? "border-primary/40" : "border-foreground/10")}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Apri la scheda di ${site.title}`} onPress={open} className="gap-stack active:opacity-70">
        <View className="flex-row items-center justify-between gap-item">
          <View className={cn("flex-row items-center gap-stack rounded-full px-item py-inline", live ? "bg-primary/10" : "bg-secondary")}>
            <View className={cn("h-[8px] w-[8px] rounded-full", live ? "bg-primary" : "bg-muted-foreground")} />
            <Text className={cn("text-[13px] font-semibold", live ? "text-primary" : "text-muted-foreground")}>{WHEN[site.when] ?? site.phase}</Text>
          </View>
          <Text className="text-[13px] font-semibold text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            {period}
          </Text>
        </View>
        <Text className="text-[22px] font-semibold leading-[28px] text-foreground">{site.title}</Text>
        {site.place ? (
          <View className="flex-row items-start gap-stack">
            <View className="pt-[2px]">
              <SymbolView {...symbolProps("mappin.and.ellipse")} size={16} tintColor={c.mutedForeground} />
            </View>
            <Text className="flex-1 text-[15px] leading-[20px] text-muted-foreground">{site.place}</Text>
          </View>
        ) : null}
        {site.notes ? <Text className="text-[15px] leading-[20px] text-foreground/80">{site.notes}</Text> : null}
      </Pressable>
      <View className="flex-row gap-stack">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Apri scheda di ${site.title}`}
          onPress={open}
          className="min-h-[52px] flex-1 flex-row items-center justify-center gap-stack rounded-control bg-primary px-item active:opacity-85"
        >
          <Text className="text-[17px] font-semibold text-primary-foreground">Apri scheda</Text>
          <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.primaryForeground} />
        </Pressable>
        {canNavigate ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Portami a ${site.title}`}
            onPress={() => openMap(site)}
            className="min-h-[52px] flex-1 flex-row items-center justify-center gap-stack rounded-control bg-primary/10 px-item active:opacity-70"
          >
            <SymbolView {...symbolProps("location")} size={18} tintColor={c.primary} />
            <Text className="text-[17px] font-semibold text-primary">Portami lì</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

// I cantieri assegnati: dove andare, quando, e le note lasciate dalla direzione.
export default function Cantieri() {
  const c = useThemeColors();
  const screen = useTabScreenStyle();
  const { data, error, loading, refreshing, reload, refresh } = useLoad(listWorkerSites, "i tuoi cantieri");
  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...screen, gap: space.item }}
      data={data?.sites ?? []}
      keyExtractor={(site) => site.id}
      renderItem={({ item }) => <SiteCard site={item} />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.mutedForeground} />}
      ListHeaderComponent={<ScreenTitle title="Cantieri" detail="Foto, chat, checklist e informazioni di ogni cantiere" />}
      ListEmptyComponent={
        loading ? (
          <SkeletonRows rows={3} tall />
        ) : error ? (
          <LoadProblem message={error} onRetry={reload} />
        ) : (
          <QuietNote>Qui compaiono i cantieri che la direzione ti assegna. Per ora non ce ne sono.</QuietNote>
        )
      }
    />
  );
}
