import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";

// Schermata di apertura: l'accesso con le credenziali Kalēa viene collegato qui.
export default function OpeningScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="flex-1 justify-between bg-background px-margin"
      style={{ paddingTop: insets.top + 48, paddingBottom: insets.bottom + 32 }}
    >
      <View>
        <Text className="text-[44px] font-semibold leading-[52px] text-foreground">Kalēa®</Text>
        <Text className="text-[22px] leading-[28px] text-muted-foreground">Suite</Text>
      </View>
      <View className="gap-stack">
        <Text className="text-[22px] font-semibold leading-[28px] text-foreground">
          Timbrature e CRM sul telefono
        </Text>
        <Text className="text-[15px] leading-[22px] text-muted-foreground">
          L’accesso con le credenziali Kalēa è in fase di collegamento.
        </Text>
      </View>
    </View>
  );
}
