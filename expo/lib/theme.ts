import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f5f0ea",
    foreground: "#1e1b4b",
    card: "#ffffff",
    cardForeground: "#1e1b4b",
    primary: "#1e1b4b",
    primaryForeground: "#ffffff",
    secondary: "#eae3d9",
    secondaryForeground: "#1e1b4b",
    muted: "#eae3d9",
    mutedForeground: "#6b6258",
    destructive: "#c4161c",
    destructiveForeground: "#ffffff",
    border: "#e2dbd1",
    input: "#f0eae2",
    console: "#14122e",
    consoleForeground: "#ffffff",
    consoleMuted: "#a9a6c4",
    tan: "#c9b08d",
    warn: "#9a4a00",
    ok: "#15803d",
  },
  dark: {
    background: "#0e0c26",
    foreground: "#ffffff",
    card: "#1a1740",
    cardForeground: "#ffffff",
    primary: "#c9b08d",
    primaryForeground: "#0e0c26",
    secondary: "#25224f",
    secondaryForeground: "#ffffff",
    muted: "#25224f",
    mutedForeground: "#a9a6c4",
    destructive: "#ff6b63",
    destructiveForeground: "#0e0c26",
    border: "#2e2b5a",
    input: "#25224f",
    console: "#1a1740",
    consoleForeground: "#ffffff",
    consoleMuted: "#a9a6c4",
    tan: "#c9b08d",
    warn: "#f2b36b",
    ok: "#6edc96",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
