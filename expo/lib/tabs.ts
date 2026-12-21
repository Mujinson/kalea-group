import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export interface AppTab {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
  /** La schermata esiste ma non compare nella barra per questo profilo. */
  hidden?: boolean;
}

const oggi: AppTab = { name: "index", title: "Oggi", sf: { default: "clock", selected: "clock.fill" }, md: "schedule", web: "schedule" };
const calendario: AppTab = { name: "calendario", title: "Calendario", sf: { default: "calendar", selected: "calendar" }, md: "calendar_today", web: "calendar_today" };
const cantieri: AppTab = { name: "cantieri", title: "Cantieri", sf: { default: "hammer", selected: "hammer.fill" }, md: "construction", web: "construction" };
const lead: AppTab = { name: "lead", title: "Lead", sf: { default: "person.2", selected: "person.2.fill" }, md: "group", web: "group" };
const commissioni: AppTab = { name: "commissioni", title: "Commissioni", sf: { default: "eurosign.circle", selected: "eurosign.circle.fill" }, md: "euro", web: "euro" };
const profilo: AppTab = { name: "profilo", title: "Profilo", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" };

/** Le stesse voci dell'area sul sito: l'operaio ha il calendario, l'ibrido i lead e le commissioni. */
export function workerTabs(hybrid: boolean): readonly AppTab[] {
  return hybrid
    ? [oggi, cantieri, lead, commissioni, profilo, { ...calendario, hidden: true }]
    : [oggi, calendario, cantieri, profilo, { ...lead, hidden: true }, { ...commissioni, hidden: true }];
}

// Direzione: la squadra di oggi, chi richiamare, i preventivi, i numeri.
export const directionTabs: readonly AppTab[] = [
  { name: "index", title: "Oggi", sf: { default: "person.2", selected: "person.2.fill" }, md: "group", web: "group" },
  { name: "lead", title: "Lead", sf: { default: "phone", selected: "phone.fill" }, md: "call", web: "call" },
  { name: "preventivi", title: "Preventivi", sf: { default: "doc.text", selected: "doc.text.fill" }, md: "description", web: "description" },
  { name: "numeri", title: "Numeri", sf: { default: "chart.bar", selected: "chart.bar.fill" }, md: "bar_chart", web: "bar_chart" },
];
