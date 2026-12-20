import { createFileRoute } from "@tanstack/react-router";
import AdminCampagne from "@/pages/admin/AdminCampagne";

export const Route = createFileRoute("/admin/campagne/")({
  component: AdminCampagne,
});
