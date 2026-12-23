import type { ReactNode } from "react";
import { Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";
import type { SFSymbol } from "expo-symbols";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

/** Spazi di una schermata con barra in basso: iPhone li mette da solo, Android e anteprima no. */
export function useTabScreenStyle() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    ...readable,
    paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
    paddingBottom: clearance + space.group,
    paddingHorizontal: space.margin,
  } as const;
}

export function ScreenTitle({ title, detail, action, eyebrow }: { title: string; detail?: string; action?: ReactNode; eyebrow?: string }) {
  return (
    <View className="flex-row items-end justify-between gap-item pb-inset">
      <View className="flex-1">
        {eyebrow ? <Text className="text-[17px] font-semibold leading-[22px] text-primary">{eyebrow}</Text> : null}
        <Text accessibilityRole="header" className="text-[34px] font-bold leading-[41px] text-foreground">
          {title}
        </Text>
        {detail ? <Text className="text-[15px] leading-[20px] text-muted-foreground">{detail}</Text> : null}
      </View>
      {action}
    </View>
  );
}

export function SectionTitle({ children, count }: { children: string; count?: number }) {
  return (
    <View className="flex-row items-baseline justify-between pb-item pt-group">
      <Text accessibilityRole="header" className="flex-1 text-[22px] font-semibold leading-[28px] text-foreground">
        {children}
      </Text>
      {count != null ? <Text className="text-[15px] text-muted-foreground">{count}</Text> : null}
    </View>
  );
}

/** Pulsante tondo con sola icona: sempre almeno 44×44. */
export function IconButton({
  icon,
  label,
  onPress,
  tone = "quiet",
  disabled,
}: {
  icon: SFSymbol;
  label: string;
  onPress: () => void;
  tone?: "quiet" | "primary";
  disabled?: boolean;
}) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      className={
        tone === "primary"
          ? "h-[44px] w-[44px] items-center justify-center rounded-full bg-primary active:opacity-80"
          : "h-[44px] w-[44px] items-center justify-center rounded-full bg-secondary active:opacity-70"
      }
    >
      <SymbolView {...symbolProps(icon)} size={20} tintColor={tone === "primary" ? c.primaryForeground : c.foreground} />
    </Pressable>
  );
}

/** Righe in attesa, nella forma di quello che sta arrivando. */
export function SkeletonRows({ rows = 4, tall }: { rows?: number; tall?: boolean }) {
  return (
    <View accessibilityLabel="Caricamento" className="gap-item">
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} className={tall ? "h-[92px] rounded-card bg-muted" : "h-[64px] rounded-control bg-muted"} />
      ))}
    </View>
  );
}

export function LoadProblem({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View className="gap-item rounded-card bg-card p-inset">
      <Text className="text-[17px] leading-[22px] text-foreground">{message}</Text>
      <Button variant="tinted" onPress={onRetry}>
        Riprova
      </Button>
    </View>
  );
}

export function QuietNote({ children }: { children: string }) {
  return <Text className="py-inset text-[15px] leading-[20px] text-muted-foreground">{children}</Text>;
}
