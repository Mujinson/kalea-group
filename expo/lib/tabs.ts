import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export interface AppTab {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
}

// Operaio: la giornata, i suoi cantieri, il profilo.
export const workerTabs: readonly AppTab[] = [
  { name: "index", title: "Oggi", sf: { default: "clock", selected: "clock.fill" }, md: "schedule", web: "schedule" },
  { name: "cantieri", title: "Cantieri", sf: { default: "hammer", selected: "hammer.fill" }, md: "construction", web: "construction" },
  { name: "profilo", title: "Profilo", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
];

// Direzione: la squadra di oggi, chi richiamare, i preventivi, i numeri.
export const directionTabs: readonly AppTab[] = [
  { name: "index", title: "Oggi", sf: { default: "person.2", selected: "person.2.fill" }, md: "group", web: "group" },
  { name: "lead", title: "Lead", sf: { default: "phone", selected: "phone.fill" }, md: "call", web: "call" },
  { name: "preventivi", title: "Preventivi", sf: { default: "doc.text", selected: "doc.text.fill" }, md: "description", web: "description" },
  { name: "numeri", title: "Numeri", sf: { default: "chart.bar", selected: "chart.bar.fill" }, md: "bar_chart", web: "bar_chart" },
];
