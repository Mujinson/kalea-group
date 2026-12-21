import { useState } from "react";
import { View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useAuth } from "@/lib/auth";
import { initials } from "@/lib/format";
import { signOut } from "@/lib/supabase-auth";

const SECTION_LABEL = { direzione: "Direzione", operaio: "Operaio", commerciale: "Commerciale", nessuno: "Nessuna sezione" } as const;

/** Chi è entrato, con quale sezione, e l'uscita. */
export function AccountView() {
  const { session, name, section } = useAuth();
  const [leaving, setLeaving] = useState(false);
  const email = session?.user.email ?? "";
  const shown = name || email.split("@")[0] || "Account";
  return (
    <View className="gap-group">
      <View className="flex-row items-center gap-inset">
        <View className="h-[64px] w-[64px] items-center justify-center rounded-full bg-console">
          <Text className="text-[22px] font-semibold text-tan">{initials(shown)}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-[22px] font-semibold leading-[28px] text-foreground">{shown}</Text>
          <Text className="text-[15px] leading-[20px] text-muted-foreground">{email}</Text>
        </View>
      </View>
      <View className="rounded-card bg-card px-inset">
        <View className="min-h-[52px] flex-row items-center justify-between gap-item">
          <Text className="text-[17px] text-foreground">Sezione</Text>
          <Text className="flex-1 text-right text-[17px] text-muted-foreground">{section ? SECTION_LABEL[section] : ""}</Text>
        </View>
      </View>
      <Button
        variant="tinted"
        disabled={leaving}
        onPress={() => {
          setLeaving(true);
          signOut().finally(() => setLeaving(false));
        }}
      >
        {leaving ? "Uscita in corso" : "Esci"}
      </Button>
    </View>
  );
}
