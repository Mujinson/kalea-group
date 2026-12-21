import { FlatList, RefreshControl, View } from "react-native";

import { Badge, Panel } from "@/components/kalea/parts";
import { LoadProblem, QuietNote, ScreenTitle, SkeletonRows, useTabScreenStyle } from "@/components/kalea/screen";
import { Text } from "@/components/ui/Text";
import { listMyCommissions, type ListMyCommissionsOutput } from "@/lib/api.gen";
import { formatEuro, formatShortDate } from "@/lib/format";
import { space, useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

type Commission = ListMyCommissionsOutput["items"][number];

function CommissionCard({ item }: { item: Commission }) {
  return (
    <Panel className="gap-stack">
      <View className="flex-row items-start justify-between gap-item">
        <Text className="flex-1 text-[17px] font-semibold leading-[22px] text-foreground">{item.customer}</Text>
        <Badge label={item.stateLabel} tone={item.state === "liquidata" ? "ok" : item.state === "da_liquidare" ? "warn" : "neutral"} />
      </View>
      <View className="flex-row items-end justify-between gap-item">
        <View className="flex-1">
          <Text className="text-[15px] leading-[20px] text-muted-foreground">{`Base ${formatEuro(item.base)}, ${item.percentage}%`}</Text>
          <Text className="text-[13px] leading-[18px] text-muted-foreground">{item.paidAt ? `Pagata il ${formatShortDate(item.paidAt)}` : formatShortDate(item.createdAt)}</Text>
        </View>
        <Text className="text-[22px] font-semibold leading-[28px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          {formatEuro(item.amount)}
        </Text>
      </View>
    </Panel>
  );
}

// Le commissioni dell'ibrido: quanto è da liquidare, quanto è già stato pagato.
export default function Commissioni() {
  const c = useThemeColors();
  const screen = useTabScreenStyle();
  const { data, error, loading, refreshing, reload, refresh } = useLoad(listMyCommissions, "le commissioni");
  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...screen, gap: space.item }}
      data={data?.items ?? []}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <CommissionCard item={item} />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.mutedForeground} />}
      ListHeaderComponent={
        <View className="gap-item">
          <ScreenTitle title="Commissioni" detail="Le mie provvigioni" />
          {data ? (
            <View className="flex-row gap-item">
              <Panel className="flex-1">
                <Text className="text-[13px] text-muted-foreground">Da liquidare</Text>
                <Text className="text-[22px] font-semibold leading-[28px] text-warn" style={{ fontVariant: ["tabular-nums"] }}>
                  {formatEuro(data.pending)}
                </Text>
              </Panel>
              <Panel className="flex-1">
                <Text className="text-[13px] text-muted-foreground">Liquidate</Text>
                <Text className="text-[22px] font-semibold leading-[28px] text-ok" style={{ fontVariant: ["tabular-nums"] }}>
                  {formatEuro(data.paid)}
                </Text>
              </Panel>
            </View>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        loading ? <SkeletonRows rows={3} tall /> : error ? <LoadProblem message={error} onRetry={reload} /> : <QuietNote>Qui compaiono le commissioni che la direzione registra a tuo nome. Per ora non ce ne sono.</QuietNote>
      }
    />
  );
}
