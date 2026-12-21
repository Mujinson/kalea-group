import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

type LocationModule = typeof import("expo-location");

// Caricato solo se il telefono lo ha: un'app installata prima dell'aggiunta della posizione non deve chiudersi.
const Location: LocationModule | null =
  Platform.OS === "web" || requireOptionalNativeModule("ExpoLocation") ? (require("expo-location") as LocationModule) : null;

export type LocationAccess = "granted" | "ask" | "denied" | "unavailable";

export interface StampPosition {
  latitude: number;
  longitude: number;
  accuracyM?: number;
}

export async function locationAccess(): Promise<LocationAccess> {
  if (!Location) return "unavailable";
  try {
    const p = await Location.getForegroundPermissionsAsync();
    if (p.granted) return "granted";
    return p.canAskAgain && p.status === "undetermined" ? "ask" : "denied";
  } catch {
    return "unavailable";
  }
}

export async function askLocation(): Promise<boolean> {
  if (!Location) return false;
  try {
    return (await Location.requestForegroundPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

/** La posizione di adesso, letta una sola volta per la timbratura; null se non arriva entro 8 secondi. */
export async function readStampPosition(): Promise<StampPosition | null> {
  if (!Location) return null;
  try {
    const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000));
    const fix = await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }), timeout]);
    if (!fix) return null;
    const accuracy = fix.coords.accuracy;
    return { latitude: fix.coords.latitude, longitude: fix.coords.longitude, ...(accuracy != null ? { accuracyM: accuracy } : {}) };
  } catch {
    return null;
  }
}
