import AsyncStorage from "@react-native-async-storage/async-storage";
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

const ASKED_DAY = "kalea.location.asked-day";
const dayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

// Una volta che il telefono ha dato la posizione, resta valida per tutta la sessione: nessun altro controllo.
let grantedThisSession = false;

/** True se oggi va ancora spiegato e chiesto il permesso: al massimo una volta al giorno. */
export async function shouldExplainLocationToday(): Promise<boolean> {
  if (grantedThisSession || (await locationAccess()) !== "ask") return false;
  try {
    return (await AsyncStorage.getItem(ASKED_DAY)) !== dayKey();
  } catch {
    return true;
  }
}

export function markLocationAskedToday(): void {
  AsyncStorage.setItem(ASKED_DAY, dayKey()).catch(() => {});
}

async function currentFix(L: LocationModule): Promise<StampPosition | null> {
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000));
  const fix = await Promise.race([L.getCurrentPositionAsync({ accuracy: L.Accuracy.High }), timeout]);
  if (!fix) return null;
  const accuracy = fix.coords.accuracy;
  return { latitude: fix.coords.latitude, longitude: fix.coords.longitude, ...(accuracy != null ? { accuracyM: accuracy } : {}) };
}

/**
 * La posizione di adesso, letta solo nel momento della timbratura, senza passaggi in più:
 * se il permesso manca lo chiede il telefono stesso, una volta, e la timbratura prosegue comunque.
 * null se la posizione non arriva entro 8 secondi o non è permessa.
 */
export async function readStampPosition(): Promise<StampPosition | null> {
  if (!Location) return null;
  try {
    // Nel browser è la lettura stessa a far comparire la richiesta, solo se serve.
    if (Platform.OS !== "web" && !grantedThisSession) {
      const access = await locationAccess();
      if (access === "ask") {
        markLocationAskedToday();
        if (!(await askLocation())) return null;
      } else if (access !== "granted") return null;
    }
    const position = await currentFix(Location);
    if (position) grantedThisSession = true;
    return position;
  } catch {
    return null;
  }
}
