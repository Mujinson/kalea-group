import { Redirect, router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";

import { FieldLabel, useStackScreenStyle } from "@/components/kalea/parts";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { createMyLead } from "@/lib/api.gen";
import { useAuth } from "@/lib/auth";
import { success } from "@/lib/haptics";
import { space } from "@/lib/theme";

// Un nuovo contatto raccolto in cantiere o al telefono: pochi campi, il resto si completa dal CRM.
export default function NuovoLead() {
  const screen = useStackScreenStyle();
  const toast = useToast();
  const { session, loading } = useAuth();
  const [form, setForm] = useState({ name: "", phone: "", email: "", city: "", projectType: "", notes: "" });
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  if (!loading && !session) return <Redirect href="/sign-in" />;

  const submit = async () => {
    if (!form.name.trim() || !form.phone.trim()) {
      setProblem("Servono almeno nome e telefono.");
      return;
    }
    setProblem(null);
    setSaving(true);
    try {
      const lead = await createMyLead({
        name: form.name.trim(),
        phone: form.phone.trim(),
        ...(form.email.trim() ? { email: form.email.trim() } : {}),
        ...(form.city.trim() ? { city: form.city.trim() } : {}),
        ...(form.projectType.trim() ? { projectType: form.projectType.trim() } : {}),
        ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
      });
      success();
      toast.show({ message: "Lead creato" });
      router.replace(`/lead/${lead.id}`);
    } catch {
      setProblem("Lead non salvato. Controlla la connessione e riprova.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 96 : 0}>
      <ScrollView className="flex-1 bg-background" keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...screen, gap: space.item }}>
        <View>
          <FieldLabel>Nome</FieldLabel>
          <Input value={form.name} onChangeText={set("name")} accessibilityLabel="Nome" textContentType="name" autoCapitalize="words" className="bg-card" />
        </View>
        <View>
          <FieldLabel>Telefono</FieldLabel>
          <Input value={form.phone} onChangeText={set("phone")} accessibilityLabel="Telefono" keyboardType="phone-pad" textContentType="telephoneNumber" className="bg-card" />
        </View>
        <View>
          <FieldLabel>Email (facoltativa)</FieldLabel>
          <Input value={form.email} onChangeText={set("email")} accessibilityLabel="Email" keyboardType="email-address" textContentType="emailAddress" autoCapitalize="none" autoCorrect={false} className="bg-card" />
        </View>
        <View>
          <FieldLabel>Città</FieldLabel>
          <Input value={form.city} onChangeText={set("city")} accessibilityLabel="Città" textContentType="addressCity" className="bg-card" />
        </View>
        <View>
          <FieldLabel>Tipo di progetto</FieldLabel>
          <Input value={form.projectType} onChangeText={set("projectType")} accessibilityLabel="Tipo di progetto" placeholder="Es. villa privata, hotel" className="bg-card" />
        </View>
        <View>
          <FieldLabel>Note</FieldLabel>
          <Input value={form.notes} onChangeText={set("notes")} accessibilityLabel="Note" multiline className="min-h-[96px] bg-card" />
        </View>
        {problem ? <Text className="text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}
        <Button disabled={saving} onPress={() => void submit()} className="min-h-[52px]">
          {saving ? "Salvataggio" : "Crea lead"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
