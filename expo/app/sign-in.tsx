import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect } from "expo-router";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type TextInputInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useAuth } from "@/lib/auth";
import { readable } from "@/lib/layout";
import { signIn } from "@/lib/supabase-auth";
import { space, useThemeColors } from "@/lib/theme";

// Accesso con le stesse credenziali del CRM e dell'app operaio sul sito.
export default function SignIn() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { session } = useAuth();
  const { height } = useWindowDimensions();
  // La foto occupa la parte alta e sfuma nel fondo della schermata.
  const photoHeight = Math.max(280, Math.round(height * 0.46));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  if (session) return <Redirect href="/" />;

  const submit = async () => {
    if (busy) return;
    const mail = email.trim().toLowerCase();
    if (!mail || !password) {
      setError("Scrivi email e password.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await signIn(mail, password);
    } catch (e) {
      const text = e instanceof Error ? e.message.toLowerCase() : "";
      setError(text.includes("invalid") || text.includes("credentials") ? "Email o password non corretti." : "Accesso non riuscito. Controlla la connessione e riprova.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "space-between",
          paddingBottom: insets.bottom + space.group,
          gap: space.group,
        }}
      >
        <View style={{ height: photoHeight }} className="overflow-hidden bg-muted">
          <Image
            source={require("../assets/brand/accesso.jpg")}
            contentFit="cover"
            contentPosition="center"
            style={StyleSheet.absoluteFill}
            accessibilityLabel="Interno con pavimento e rivestimenti in rovere"
          />
          <LinearGradient colors={[`${c.console}80`, `${c.console}26`, c.background]} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
          <View className="flex-1 items-center justify-center" style={{ paddingTop: insets.top }}>
            <Image
              source={require("../assets/brand/kalea-logo.png")}
              contentFit="contain"
              style={{ width: 200, height: 72 }}
              accessibilityLabel="Kalēa"
            />
          </View>
        </View>

        <View className="gap-item px-margin" style={readable}>
          <Text accessibilityRole="header" className="pb-stack text-[28px] font-semibold leading-[34px] text-foreground">
            Accedi
          </Text>
          <Input
            accessibilityLabel="Email"
            placeholder="Email"
            placeholderTextColor={c.mutedForeground}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            autoComplete="email"
            textContentType="username"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            className="min-h-[52px] text-[17px]"
          />
          <Input
            ref={passwordRef}
            accessibilityLabel="Password"
            placeholder="Password"
            placeholderTextColor={c.mutedForeground}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={() => void submit()}
            className="min-h-[52px] text-[17px]"
          />
          {error ? (
            <Text accessibilityLiveRegion="polite" className="text-[15px] leading-[20px] text-destructive">
              {error}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: busy, busy }}
            disabled={busy}
            onPress={() => void submit()}
            className="mt-stack min-h-[56px] items-center justify-center rounded-control bg-primary px-inset active:opacity-85"
          >
            <Text className="text-[17px] font-semibold text-primary-foreground">{busy ? "Accesso in corso" : "Entra"}</Text>
          </Pressable>
          <Text className="pt-stack text-[13px] leading-[18px] text-muted-foreground">
            Usa l’email e la password del CRM Kalēa. Operai e direzione entrano da qui: ognuno vede la sua sezione.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
