import { Redirect } from "expo-router";
import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AccountView } from "@/components/kalea/account";
import { useAuth } from "@/lib/auth";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const { session, loading } = useAuth();
  if (!loading && !session) return <Redirect href="/sign-in" />;
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, padding: space.margin, paddingBottom: insets.bottom + space.group }}
    >
      <AccountView />
    </ScrollView>
  );
}
