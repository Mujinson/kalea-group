import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

type Picker = typeof import("expo-image-picker");
type Manipulator = typeof import("expo-image-manipulator");

// Caricati solo se il telefono li ha: un'app installata prima dell'aggiunta delle foto non deve chiudersi.
const web = Platform.OS === "web";
const ImagePicker: Picker | null = web || requireOptionalNativeModule("ExponentImagePicker") ? (require("expo-image-picker") as Picker) : null;
const ImageManipulator: Manipulator | null = web || requireOptionalNativeModule("ExpoImageManipulator") ? (require("expo-image-manipulator") as Manipulator) : null;

export type PhotoSourceKind = "camera" | "library";
export type PhotoResult = { ok: true; base64: string; uri: string } | { ok: false; reason: "cancelled" | "denied" | "unavailable" | "too_big" };

// L'invio accetta al massimo ~700 KB: si riduce finché ci sta.
const STEPS: readonly { width: number; compress: number }[] = [
  { width: 1600, compress: 0.6 },
  { width: 1280, compress: 0.5 },
  { width: 960, compress: 0.45 },
];
const MAX_BASE64 = 940_000;

export const cameraAvailable = !web && ImagePicker != null;
export const photosAvailable = ImagePicker != null && ImageManipulator != null;

/** Scatta o sceglie una foto e la riduce a un JPEG leggero, pronto da inviare. */
export async function takePhoto(source: PhotoSourceKind): Promise<PhotoResult> {
  if (!ImagePicker || !ImageManipulator) return { ok: false, reason: "unavailable" };
  try {
    const useCamera = source === "camera" && cameraAvailable;
    if (useCamera) {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) return { ok: false, reason: "denied" };
    }
    const picked = useCamera
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
    const asset = picked.canceled ? undefined : picked.assets[0];
    if (!asset) return { ok: false, reason: "cancelled" };
    for (const step of STEPS) {
      const resize = asset.width > step.width ? [{ resize: { width: step.width } }] : [];
      const out = await ImageManipulator.manipulateAsync(asset.uri, resize, { compress: step.compress, format: ImageManipulator.SaveFormat.JPEG, base64: true });
      if (out.base64 && out.base64.length <= MAX_BASE64) return { ok: true, base64: out.base64, uri: out.uri };
    }
    return { ok: false, reason: "too_big" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export function photoProblem(reason: Exclude<PhotoResult, { ok: true }>["reason"]): string | null {
  if (reason === "cancelled") return null;
  if (reason === "denied") return "Consenti l'uso della fotocamera dalle impostazioni del telefono.";
  if (reason === "too_big") return "La foto è troppo pesante. Riprova con un'altra.";
  return "Le foto non sono disponibili su questo telefono. Aggiorna l'app.";
}
