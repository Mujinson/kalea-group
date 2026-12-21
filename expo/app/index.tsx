import { Image } from "expo-image";
import { Redirect } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LoadProblem } from "@/components/kalea/screen";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useAuth } from "@/lib/auth";
import { signOut } from "@/lib/supabase-auth";
import { useThemeColors } from "@/lib/theme";

function Wordmark() {
  const c = useThemeColors();
  return (
    <Image
      source={require("../assets/brand/kalea-logo.png")}
      tintColor={c.foreground}
      contentFit="contain"
      contentPosition="left"
      style={{ width: 160, height: 58 }}
      accessibilityLabel="Kalēa"
    />
  );
}

// Ingresso: manda ognuno alla sua sezione, in base all'accesso.
export default function Entry() {
  const insets = useSafeAreaInsets();
  const { session, loading, section, problem, retry } = useAuth();

  if (!loading && !session) return <Redirect href="/sign-in" />;
  if (section === "direzione") return <Redirect href="/direzione" />;
  if (section === "operaio") return <Redirect href="/operaio" />;

  return (
    <View className="flex-1 justify-between bg-background px-margin" style={{ paddingTop: insets.top + 48, paddingBottom: insets.bottom + 32 }}>
      <Wordmark />
      {loading ? (
        <View accessibilityLabel="Caricamento" className="gap-item">
          <View className="h-[64px] rounded-control bg-muted" />
          <View className="h-[64px] rounded-control bg-muted" />
        </View>
      ) : problem ? (
        <View className="gap-item">
          <LoadProblem
            message={problem === "unavailable" ? "I dati non sono disponibili in questa anteprima." : "Non riesco a caricare il tuo profilo. Controlla la connessione."}
            onRetry={retry}
          />
          <Button variant="ghost" onPress={() => void signOut()}>
            Esci
          </Button>
        </View>
      ) : (
        <View className="gap-item">
          <Text className="text-[22px] font-semibold leading-[28px] text-foreground">
            {section === "commerciale" ? "La sezione commerciale arriva presto" : "Questo accesso non ha una sezione nell’app"}
          </Text>
          <Text className="text-[15px] leading-[22px] text-muted-foreground">
            {section === "commerciale" ? "Per ora lead, clienti e preventivi restano sul CRM dal sito." : "Chiedi alla direzione di assegnarti un ruolo, poi rientra."}
          </Text>
          <Button variant="tinted" onPress={() => void signOut()}>
            Esci
          </Button>
        </View>
      )}
    </View>
  );
}
