import { ScrollView } from "react-native";

import { AccountView } from "@/components/kalea/account";
import { ScreenTitle, useTabScreenStyle } from "@/components/kalea/screen";

export default function Profilo() {
  const screen = useTabScreenStyle();
  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={screen}>
      <ScreenTitle title="Profilo" />
      <AccountView />
    </ScrollView>
  );
}
