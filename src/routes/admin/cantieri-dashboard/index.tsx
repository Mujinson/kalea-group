import { createFileRoute } from "@tanstack/react-router";
import CantieriDashboard from "@/pages/admin/cantieri/CantieriDashboard";

export const Route = createFileRoute("/admin/cantieri-dashboard/")({
  component: CantieriDashboard,
});
