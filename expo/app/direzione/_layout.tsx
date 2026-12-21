import { Redirect } from "expo-router";

import { RoleTabs } from "@/components/role-tabs";
import { useAuth } from "@/lib/auth";
import { directionTabs } from "@/lib/tabs";

export default function Layout() {
  const { session, loading, section } = useAuth();
  if (!loading && !session) return <Redirect href="/sign-in" />;
  if (!loading && section !== "direzione") return <Redirect href="/" />;
  return <RoleTabs tabs={directionTabs} />;
}
