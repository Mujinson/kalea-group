import type { SFSymbol } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Spazi di una schermata aperta sopra le schede, con la barra del titolo di sistema. */
export function useStackScreenStyle(extraBottom = 0) {
  const insets = useSafeAreaInsets();
  return { ...readable, paddingTop: space.inset, paddingBottom: insets.bottom + space.group + extraBottom, paddingHorizontal: space.margin } as const;
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <View className={cn("rounded-card border-hairline border-foreground/10 bg-card p-inset", className)}>{children}</View>;
}

export function PanelTitle({ children }: { children: string }) {
  return <Text className="pb-stack text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">{children}</Text>;
}

/** Azione breve con icona: chiama, naviga, apri. Sempre alta almeno 44. */
export function ActionPill({
  icon,
  label,
  onPress,
  tone = "quiet",
  accessibilityLabel,
  grow,
}: {
  icon: SFSymbol;
  label: string;
  onPress: () => void;
  tone?: "quiet" | "primary" | "danger";
  accessibilityLabel?: string;
  grow?: boolean;
}) {
  const c = useThemeColors();
  const tint = tone === "primary" ? c.primaryForeground : tone === "danger" ? c.destructive : c.foreground;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      className={cn(
        "min-h-[44px] flex-row items-center justify-center gap-stack rounded-control px-inset",
        grow && "flex-1",
        tone === "primary" ? "bg-primary active:opacity-85" : tone === "danger" ? "bg-destructive/10 active:opacity-70" : "bg-secondary active:opacity-70",
      )}
    >
      <SymbolView {...symbolProps(icon)} size={18} tintColor={tint} />
      <Text className={cn("text-[15px] font-semibold", tone === "primary" ? "text-primary-foreground" : tone === "danger" ? "text-destructive" : "text-foreground")}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={cn("min-h-[44px] items-center justify-center rounded-full px-inset", selected ? "bg-primary" : "bg-secondary active:opacity-70")}
    >
      <Text className={cn("text-[15px] font-semibold", selected ? "text-primary-foreground" : "text-foreground")}>{label}</Text>
    </Pressable>
  );
}

const TONES = {
  neutral: { box: "bg-secondary", text: "text-foreground" },
  accent: { box: "bg-primary/15", text: "text-primary" },
  ok: { box: "bg-ok/15", text: "text-ok" },
  warn: { box: "bg-warn/15", text: "text-warn" },
  danger: { box: "bg-destructive/10", text: "text-destructive" },
} as const;

export type BadgeTone = keyof typeof TONES;

export function Badge({ label, tone = "neutral" }: { label: string; tone?: BadgeTone }) {
  return (
    <View className={cn("self-start rounded-full px-item py-inline", TONES[tone].box)}>
      <Text className={cn("text-[13px] font-semibold", TONES[tone].text)}>{label}</Text>
    </View>
  );
}

/** Coppie etichetta/valore, una per riga. */
export function InfoRows({ rows }: { rows: readonly { label: string; value: string }[] }) {
  return (
    <View>
      {rows.map((row, i) => (
        <View key={row.label} className={cn("flex-row justify-between gap-item py-stack", i > 0 && "border-t-hairline border-border")}>
          <Text className="text-[15px] leading-[20px] text-muted-foreground">{row.label}</Text>
          <Text className="flex-1 text-right text-[15px] font-semibold leading-[20px] text-foreground">{row.value}</Text>
        </View>
      ))}
    </View>
  );
}

export function FieldLabel({ children }: { children: string }) {
  return <Text className="pb-inline text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">{children}</Text>;
}
