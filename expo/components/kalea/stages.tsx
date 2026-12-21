import { SymbolView } from "expo-symbols";
import type { SFSymbol } from "expo-symbols";
import { View } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export type Stage = "start_home" | "arrive_site" | "pause_start" | "pause_end" | "leave_site" | "arrive_home";

export const STAGES: readonly Stage[] = ["start_home", "arrive_site", "pause_start", "pause_end", "leave_site", "arrive_home"];

export const STAGE_LABEL: Record<Stage, string> = {
  start_home: "Parto da casa",
  arrive_site: "Arrivato in cantiere",
  pause_start: "Inizio pausa",
  pause_end: "Fine pausa",
  leave_site: "Fine giornata in cantiere",
  arrive_home: "Arrivato a casa",
};

export const STAGE_SHORT: Record<Stage, string> = {
  start_home: "Partenza",
  arrive_site: "Arrivo cantiere",
  pause_start: "Inizio pausa",
  pause_end: "Fine pausa",
  leave_site: "Fine cantiere",
  arrive_home: "Arrivo a casa",
};

/** Cosa sta facendo la persona dopo l'ultima tappa timbrata. */
export const STAGE_STATUS: Record<Stage, string> = {
  start_home: "In viaggio verso il cantiere",
  arrive_site: "In cantiere",
  pause_start: "In pausa",
  pause_end: "In cantiere",
  leave_site: "Rientro a casa",
  arrive_home: "Giornata chiusa",
};

export const STAGE_ICON: Record<Stage, SFSymbol> = {
  start_home: "car",
  arrive_site: "mappin",
  pause_start: "cup.and.saucer",
  pause_end: "play",
  leave_site: "flag",
  arrive_home: "house",
};

export const isStage = (value: string | null | undefined): value is Stage => !!value && (STAGES as readonly string[]).includes(value);

/** Il cartellino: le sei tappe della giornata, fatte, prossima e da fare. Sta sul pannello notte. */
export function StageTrack({ done, next }: { done: readonly string[]; next: string | null }) {
  const c = useThemeColors();
  const fixed = new Set(done);
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={`Tappe timbrate: ${fixed.size} su 6`} className="flex-row items-center">
      {STAGES.map((stage, i) => {
        const isDone = fixed.has(stage);
        const isNext = next === stage;
        const following = STAGES[i + 1];
        return (
          <View key={stage} className={following ? "flex-1 flex-row items-center" : "flex-row items-center"}>
            <View
              className={
                isDone
                  ? "h-[36px] w-[36px] items-center justify-center rounded-full bg-tan"
                  : isNext
                    ? "h-[36px] w-[36px] items-center justify-center rounded-full border border-tan"
                    : "h-[36px] w-[36px] items-center justify-center rounded-full border border-console-muted/40"
              }
            >
              <SymbolView {...symbolProps(STAGE_ICON[stage])} size={16} tintColor={isDone ? c.console : isNext ? c.tan : c.consoleMuted} />
            </View>
            {following ? <View className={fixed.has(following) ? "mx-inline h-[2px] flex-1 rounded-full bg-tan" : "mx-inline h-[2px] flex-1 rounded-full bg-console-muted/30"} /> : null}
          </View>
        );
      })}
    </View>
  );
}

/** Lo stesso cartellino in piccolo, accanto a una persona nell'elenco della direzione. */
export function StageDots({ done }: { done: readonly string[] }) {
  const fixed = new Set(done);
  return (
    <View accessibilityLabel={`${fixed.size} tappe su 6`} className="flex-row items-center gap-inline">
      {STAGES.map((stage) => (
        <View key={stage} className={fixed.has(stage) ? "h-[6px] w-[14px] rounded-full bg-primary" : "h-[6px] w-[14px] rounded-full bg-muted"} />
      ))}
    </View>
  );
}
