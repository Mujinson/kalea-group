import { Image } from "expo-image";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";

import { ActionPill, Chip, FieldLabel, useStackScreenStyle } from "@/components/kalea/parts";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { reportSiteIssue } from "@/lib/api.gen";
import { useAuth } from "@/lib/auth";
import { success } from "@/lib/haptics";
import { cameraAvailable, photoProblem, takePhoto, type PhotoSourceKind } from "@/lib/photo";
import { space } from "@/lib/theme";

type IssueType = "materiale_mancante" | "problema_tecnico" | "ritardo" | "cliente_assente" | "altro";
const TYPES: readonly { value: IssueType; label: string }[] = [
  { value: "materiale_mancante", label: "Materiale mancante" },
  { value: "problema_tecnico", label: "Problema tecnico" },
  { value: "ritardo", label: "Ritardo" },
  { value: "cliente_assente", label: "Cliente assente" },
  { value: "altro", label: "Altro" },
];

// Segnalazione alla direzione di un problema in cantiere: tipo, due righe e una foto.
export default function Segnala() {
  const screen = useStackScreenStyle();
  const toast = useToast();
  const { session, loading } = useAuth();
  const site = String(useLocalSearchParams<{ site: string }>().site ?? "");
  const [type, setType] = useState<IssueType>("materiale_mancante");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<{ base64: string; uri: string } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!loading && !session) return <Redirect href="/sign-in" />;

  const pick = async (source: PhotoSourceKind) => {
    const shot = await takePhoto(source);
    if (shot.ok) {
      setPhoto({ base64: shot.base64, uri: shot.uri });
      setProblem(null);
    } else setProblem(photoProblem(shot.reason));
  };

  const submit = async () => {
    if (!photo) {
      setProblem("Aggiungi una foto: serve alla direzione per capire il problema.");
      return;
    }
    setSaving(true);
    setProblem(null);
    try {
      await reportSiteIssue({ id: site, issueType: type, imageBase64: photo.base64, ...(description.trim() ? { description: description.trim() } : {}) });
      success();
      toast.show({ message: "Segnalazione inviata alla direzione" });
      router.back();
    } catch {
      setProblem("Segnalazione non inviata. Controlla la connessione e riprova.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 96 : 0}>
      <ScrollView className="flex-1 bg-background" keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...screen, gap: space.inset }}>
        <View>
          <FieldLabel>Che cosa è successo</FieldLabel>
          <View className="flex-row flex-wrap gap-stack">
            {TYPES.map((t) => (
              <Chip key={t.value} label={t.label} selected={type === t.value} onPress={() => setType(t.value)} />
            ))}
          </View>
        </View>
        <View>
          <FieldLabel>Descrizione</FieldLabel>
          <Input value={description} onChangeText={setDescription} placeholder="Scrivi due righe per la direzione" accessibilityLabel="Descrizione del problema" multiline className="min-h-[96px] bg-card" />
        </View>
        <View className="gap-stack">
          <FieldLabel>Foto (obbligatoria)</FieldLabel>
          {photo ? (
            <View className="overflow-hidden rounded-card bg-secondary" style={{ aspectRatio: 4 / 3 }}>
              <Image source={{ uri: photo.uri }} style={{ flex: 1 }} contentFit="cover" accessibilityLabel="Foto della segnalazione" />
            </View>
          ) : null}
          <View className="flex-row gap-stack">
            {cameraAvailable ? <ActionPill grow icon="camera" label={photo ? "Rifai la foto" : "Scatta foto"} onPress={() => void pick("camera")} /> : null}
            <ActionPill grow icon="photo" label="Dalla galleria" onPress={() => void pick("library")} />
          </View>
        </View>
        {problem ? <Text className="text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}
        <Button disabled={saving} onPress={() => void submit()} className="min-h-[52px]">
          {saving ? "Invio in corso" : "Invia segnalazione"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
