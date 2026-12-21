import { FlatList, RefreshControl, View } from "react-native";

import { LoadProblem, QuietNote, ScreenTitle, SectionTitle, SkeletonRows, useTabScreenStyle } from "@/components/kalea/screen";
import { Text } from "@/components/ui/Text";
import { getNumbers, type GetNumbersOutput } from "@/lib/api.gen";
import { formatEuro } from "@/lib/format";
import { useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

type Site = GetNumbersOutput["sites"][number];

const pct = (value: number) => `${value.toFixed(1).replace(".", ",")}%`;

function Pair({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1">
      <Text className="text-[13px] text-console-muted">{label}</Text>
      <Text className="text-[22px] font-semibold leading-[28px] text-console-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
    </View>
  );
}

function Summary({ data }: { data: GetNumbersOutput }) {
  const t = data.totals;
  const cashBase = t.collected + t.toCollect;
  const share = cashBase > 0 ? Math.min(1, t.collected / cashBase) : 0;
  return (
    <View className="gap-margin rounded-hero bg-console p-margin">
      <View>
        <Text className="text-[15px] font-semibold text-tan">Utile dei cantieri</Text>
        <View className="flex-row items-baseline justify-between gap-item">
          <Text className="text-[40px] font-light leading-[48px] text-console-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            {formatEuro(t.margin)}
          </Text>
          <Text className="text-[17px] font-semibold text-tan">{pct(t.marginPct)}</Text>
        </View>
        <Text className="text-[13px] text-console-muted">{`Sul venduto netto di ${t.count} cantieri`}</Text>
      </View>
      <View className="flex-row gap-inset">
        <Pair label="Venduto netto" value={formatEuro(t.sold)} />
        <Pair label="Costi" value={formatEuro(t.totalCost)} />
      </View>
      <View className="gap-stack">
        <View accessibilityLabel={`Incassato ${Math.round(share * 100)} per cento`} className="h-[8px] overflow-hidden rounded-full bg-console-foreground/10">
          <View className="h-[8px] rounded-full bg-tan" style={{ width: `${Math.round(share * 100)}%` }} />
        </View>
        <View className="flex-row gap-inset">
          <Pair label="Incassato" value={formatEuro(t.collected)} />
          <Pair label="Da incassare" value={formatEuro(t.toCollect)} />
        </View>
        <Text className="text-[13px] text-console-muted">{`Fatturato finora ${formatEuro(t.invoiced)}`}</Text>
      </View>
    </View>
  );
}

function SiteRow({ site, first }: { site: Site; first: boolean }) {
  return (
    <View className={first ? "flex-row items-center gap-item py-item" : "flex-row items-center gap-item border-t-hairline border-border py-item"}>
      <View className="flex-1 gap-inline">
        <Text numberOfLines={1} className="text-[17px] font-semibold leading-[22px] text-foreground">
          {site.title}
        </Text>
        <Text className="text-[15px] leading-[20px] text-muted-foreground">{`Venduto ${formatEuro(site.sold)}, costi ${formatEuro(site.totalCost)}`}</Text>
        <Text className="text-[13px] leading-[18px] text-muted-foreground">{site.toCollect > 0 ? `${site.phase}, da incassare ${formatEuro(site.toCollect)}` : site.phase}</Text>
      </View>
      <View className="items-end gap-inline">
        <Text className={site.margin < 0 ? "text-[17px] font-semibold text-warn" : "text-[17px] font-semibold text-foreground"} style={{ fontVariant: ["tabular-nums"] }}>
          {formatEuro(site.margin)}
        </Text>
        <Text className="text-[13px] text-muted-foreground">{site.sold > 0 ? pct(site.marginPct) : "Senza venduto"}</Text>
      </View>
    </View>
  );
}

// I numeri dei cantieri, gli stessi di Economia cantieri nel CRM.
export default function Numeri() {
  const c = useThemeColors();
  const screen = useTabScreenStyle();
  const { data, error, loading, refreshing, reload, refresh } = useLoad(getNumbers, "i numeri");
  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={screen}
      data={data?.sites ?? []}
      keyExtractor={(site) => site.id}
      renderItem={({ item, index }) => <SiteRow site={item} first={index === 0} />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.mutedForeground} />}
      ListHeaderComponent={
        <View>
          <ScreenTitle title="Numeri" detail="Incassi e utile dei cantieri" />
          {data ? (
            <>
              <Summary data={data} />
              <SectionTitle count={data.sites.length}>Per cantiere</SectionTitle>
            </>
          ) : loading ? (
            <SkeletonRows rows={4} tall />
          ) : error ? (
            <LoadProblem message={error} onRetry={reload} />
          ) : null}
        </View>
      }
      ListEmptyComponent={data ? <QuietNote>Nessun cantiere con numeri da mostrare.</QuietNote> : undefined}
    />
  );
}
