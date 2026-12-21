import { router } from "expo-router";
import { useState } from "react";
import { RefreshControl, ScrollView, View } from "react-native";

import { ActionPill, Panel, PanelTitle } from "@/components/kalea/parts";
import { ScreenTitle, SkeletonRows, useTabScreenStyle } from "@/components/kalea/screen";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { getWorkerDay } from "@/lib/api.gen";
import { useAuth } from "@/lib/auth";
import { formatHM, initials, monthName } from "@/lib/format";
import { callPhone } from "@/lib/links";
import { signOut } from "@/lib/supabase-auth";
import { useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 items-center">
      <Text className="text-[22px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
      <Text className="text-[13px] text-muted-foreground">{label}</Text>
    </View>
  );
}

// Chi sono, le mie ore del mese, le richieste di ferie e l'uscita.
export default function Profilo() {
  const c = useThemeColors();
  const screen = useTabScreenStyle();
  const { session, name, hybrid, phone } = useAuth();
  const { data: day, loading, refreshing, refresh } = useLoad(getWorkerDay, "le tue ore");
  const [leaving, setLeaving] = useState(false);
  const email = session?.user.email ?? "";
  const shown = name || email.split("@")[0] || "Account";

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={screen}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.mutedForeground} />}
    >
      <ScreenTitle title="Profilo" />
      <View className="gap-item">
        <Panel className="flex-row items-center gap-inset">
          <View className="h-[64px] w-[64px] items-center justify-center rounded-full bg-console">
            <Text className="text-[22px] font-semibold text-tan">{initials(shown)}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-[22px] font-semibold leading-[28px] text-foreground">{shown}</Text>
            <Text className="text-[15px] leading-[20px] text-muted-foreground">{hybrid ? "Posatore e commerciale" : "Posatore"}</Text>
          </View>
        </Panel>

        <Panel>
          <PanelTitle>{`Le mie ore di ${monthName()}`}</PanelTitle>
          {day ? (
            <View className="flex-row py-stack">
              <Figure label="In cantiere" value={formatHM(day.month.siteMinutes)} />
              <Figure label="Di guida" value={formatHM(day.month.travelMinutes)} />
              <Figure label="Giornate" value={String(day.month.days)} />
            </View>
          ) : loading ? (
            <SkeletonRows rows={1} />
          ) : (
            <Text className="text-[15px] text-muted-foreground">Le ore non sono disponibili ora. Trascina in basso per riprovare.</Text>
          )}
        </Panel>

        <Panel>
          <PanelTitle>Contatti</PanelTitle>
          <Text className="py-stack text-[17px] text-foreground">{email}</Text>
          {phone ? (
            <View className="flex-row items-center justify-between gap-item border-t-hairline border-border pt-stack">
              <Text className="flex-1 text-[17px] text-foreground">{phone}</Text>
              <ActionPill icon="phone" label="Chiama" onPress={() => callPhone(phone)} />
            </View>
          ) : null}
        </Panel>

        <ActionPill icon="calendar" label="Richiedi ferie o indisponibilità" onPress={() => router.push("/ferie")} />
        <ActionPill icon="bell" label="Avvisi" onPress={() => router.push("/notifiche")} />
        <Button
          disabled={leaving}
          onPress={() => {
            setLeaving(true);
            signOut().finally(() => setLeaving(false));
          }}
        >
          {leaving ? "Uscita in corso" : "Esci"}
        </Button>
      </View>
    </ScrollView>
  );
}
