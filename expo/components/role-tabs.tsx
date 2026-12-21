import { NativeTabs } from "expo-router/native-tabs";

import { usePlatformTabsOptions } from "@/components/native";
import type { AppTab } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

/** La barra in basso del telefono: quella di sistema su iPhone e Android. */
export function RoleTabs({ tabs }: { tabs: readonly AppTab[] }) {
  const options = usePlatformTabsOptions();
  const c = useThemeColors();
  return (
    <NativeTabs {...options} tintColor={c.primary} indicatorColor={c.secondary} labelVisibilityMode="labeled">
      {tabs.filter((tab) => !tab.hidden).map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
