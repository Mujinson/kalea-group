import { createFileRoute } from "@tanstack/react-router";
import AdminMap from "@/pages/admin/AdminMap";

export const Route = createFileRoute("/admin/mappa/")({
  component: AdminMap,
});
