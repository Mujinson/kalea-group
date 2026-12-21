import * as WebBrowser from "expo-web-browser";
import { Linking, Platform } from "react-native";

const digits = (phone: string) => phone.replace(/[^\d+]/g, "");

export const callPhone = (phone: string) => void Linking.openURL(`tel:${digits(phone)}`);
export const writeEmail = (email: string) => void Linking.openURL(`mailto:${email}`);
export const openWhatsApp = (phone: string) => void Linking.openURL(`https://wa.me/${digits(phone).replace("+", "")}`);

/** Apre il navigatore del telefono verso il cantiere. */
export function openMap(target: { latitude: number | null; longitude: number | null; place: string | null; title: string }) {
  const query = target.latitude != null && target.longitude != null ? `${target.latitude},${target.longitude}` : encodeURIComponent(target.place ?? target.title);
  const url = Platform.OS === "ios" ? `http://maps.apple.com/?daddr=${query}` : `https://www.google.com/maps/dir/?api=1&destination=${query}`;
  void Linking.openURL(url);
}

/** Apre una pagina (allegato, preventivo sul CRM) nel browser dentro l'app. */
export function openPage(url: string) {
  if (Platform.OS === "web") void Linking.openURL(url);
  else void WebBrowser.openBrowserAsync(url).catch(() => Linking.openURL(url));
}
