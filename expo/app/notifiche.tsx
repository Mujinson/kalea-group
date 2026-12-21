import { Redirect } from "expo-router";
import { useEffect } from "react";
import { FlatList, RefreshControl, View } from "react-native";

import { useStackScreenStyle } from "@/components/kalea/parts";
import { LoadProblem, QuietNote, SkeletonRows } from "@/components/kalea/screen";
import { Text } from "@/components/ui/Text";
import { listNotifications, markNotificationsRead } from "@/lib/api.gen";
import { useAuth } from "@/lib/auth";
import { formatWhen } from "@/lib/format";
import { useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

// Gli avvisi della direzione: aprendoli risultano letti.
export default function Notifiche() {
  const c = useThemeColors();
  const screen = useStackScreenStyle();
  const { session, loading: authLoading } = useAuth();
  const { data, error, loading, refreshing, reload, refresh } = useLoad(listNotifications, "gli avvisi");
  const unread = data?.unread ?? 0;

  useEffect(() => {
    if (unread > 0) markNotificationsRead().catch(() => {});
  }, [unread]);

  if (!authLoading && !session) return <Redirect href="/sign-in" />;

  return (
    <FlatList
      className="flex-1 bg-background"
      contentContainerStyle={screen}
      data={data?.items ?? []}
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.mutedForeground} />}
      renderItem={({ item, index }) => (
        <View className={index > 0 ? "flex-row gap-item border-t-hairline border-border py-item" : "flex-row gap-item py-item"}>
          <View className={item.read ? "mt-[7px] h-[8px] w-[8px] rounded-full" : "mt-[7px] h-[8px] w-[8px] rounded-full bg-primary"} />
          <View className="flex-1">
            <Text className={item.read ? "text-[17px] leading-[22px] text-foreground" : "text-[17px] font-semibold leading-[22px] text-foreground"}>{item.title}</Text>
            {item.body ? <Text className="text-[15px] leading-[20px] text-muted-foreground">{item.body}</Text> : null}
            <Text className="text-[13px] leading-[18px] text-muted-foreground">{formatWhen(item.createdAt)}</Text>
          </View>
        </View>
      )}
      ListEmptyComponent={loading ? <SkeletonRows rows={5} /> : error ? <LoadProblem message={error} onRetry={reload} /> : <QuietNote>Nessun avviso. Qui arrivano le novità dalla direzione.</QuietNote>}
    />
  );
}
