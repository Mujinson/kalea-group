import { useState } from "react";
import { FlatList, Linking, Pressable, RefreshControl, View } from "react-native";

import { LoadProblem, QuietNote, ScreenTitle, SkeletonRows, useTabScreenStyle } from "@/components/kalea/screen";
import { SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { listQuotes, type ListQuotesOutput } from "@/lib/api.gen";
import { formatEuro, formatShortDate } from "@/lib/format";
import { useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

type Quote = ListQuotesOutput["quotes"][number];
type Filter = "tutti" | "aperti" | "vinti" | "persi";

const FILTERS: { label: string; value: Filter }[] = [
  { label: "Tutti", value: "tutti" },
  { label: "Aperti", value: "aperti" },
  { label: "Vinti", value: "vinti" },
  { label: "Persi", value: "persi" },
];

const GROUP: Record<string, Filter> = { draft: "aperti", sent: "aperti", accepted: "vinti", converted: "vinti", invoiced: "vinti", rejected: "persi", expired: "persi" };

function QuoteRow({ quote, first }: { quote: Quote; first: boolean }) {
  const group = GROUP[quote.status];
  const date = quote.sentAt ? `Inviato il ${formatShortDate(quote.sentAt)}` : `Creato il ${formatShortDate(quote.createdAt)}`;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${quote.number}, ${quote.client}, ${formatEuro(quote.total)}, ${quote.statusLabel}. Apri nel CRM`}
      onPress={() => void Linking.openURL(quote.url)}
      className={first ? "min-h-[64px] flex-row items-center gap-item py-item active:opacity-60" : "min-h-[64px] flex-row items-center gap-item border-t-hairline border-border py-item active:opacity-60"}
    >
      <View className="flex-1 gap-inline">
        <Text numberOfLines={1} className="text-[17px] font-semibold leading-[22px] text-foreground">
          {quote.client}
        </Text>
        <Text numberOfLines={1} className="text-[15px] leading-[20px] text-muted-foreground">
          {quote.project ?? quote.number}
        </Text>
        <Text className="text-[13px] leading-[18px] text-muted-foreground">{quote.project ? `${quote.number}, ${date.toLowerCase()}` : date}</Text>
      </View>
      <View className="items-end gap-inline">
        <Text className="text-[17px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          {formatEuro(quote.total)}
        </Text>
        <Text className={group === "vinti" ? "text-[13px] font-semibold text-primary" : group === "persi" ? "text-[13px] text-muted-foreground" : "text-[13px] font-semibold text-warn"}>
          {quote.statusLabel}
        </Text>
      </View>
    </Pressable>
  );
}

// I preventivi e a che punto sono; il documento si apre nel CRM.
export default function Preventivi() {
  const c = useThemeColors();
  const screen = useTabScreenStyle();
  const [filter, setFilter] = useState<Filter>("tutti");
  const { data, error, loading, refreshing, reload, refresh } = useLoad(listQuotes, "i preventivi");
  const all = data?.quotes ?? [];
  const shown = filter === "tutti" ? all : all.filter((q) => GROUP[q.status] === filter);
  const open = all.filter((q) => GROUP[q.status] === "aperti");

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={screen}
      data={shown}
      keyExtractor={(q) => q.id}
      renderItem={({ item, index }) => <QuoteRow quote={item} first={index === 0} />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.mutedForeground} />}
      ListHeaderComponent={
        <View className="gap-inset pb-stack">
          <ScreenTitle
            title="Preventivi"
            {...(data ? { detail: `${open.length} aperti per ${formatEuro(open.reduce((sum, q) => sum + q.total, 0))}` } : {})}
          />
          <SegmentedControl options={FILTERS} value={filter} onChange={setFilter} />
        </View>
      }
      ListEmptyComponent={
        loading ? (
          <SkeletonRows rows={6} />
        ) : error ? (
          <LoadProblem message={error} onRetry={reload} />
        ) : (
          <QuietNote>{filter === "tutti" ? "Qui compaiono i preventivi creati nel CRM." : "Nessun preventivo in questo gruppo."}</QuietNote>
        )
      }
    />
  );
}
