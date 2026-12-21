import { Redirect } from "expo-router";

import { RoleTabs } from "@/components/role-tabs";
import { useAuth } from "@/lib/auth";
import { workerTabs } from "@/lib/tabs";

export default function Layout() {
  const { session, loading, section, hybrid } = useAuth();
  if (!loading && !session) return <Redirect href="/sign-in" />;
  if (!loading && section !== "operaio") return <Redirect href="/" />;
  return <RoleTabs tabs={workerTabs(hybrid)} />;
}
