import { createFileRoute } from "@tanstack/react-router";
import CantieriOperaiOre from "@/pages/admin/cantieri/CantieriOperaiOre";

export const Route = createFileRoute("/admin/cantieri-operai/")({
  component: CantieriOperaiOre,
});
