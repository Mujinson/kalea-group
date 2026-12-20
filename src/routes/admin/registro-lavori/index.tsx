import { createFileRoute } from "@tanstack/react-router";
import AdminWorkLogs from "@/pages/admin/AdminWorkLogs";

export const Route = createFileRoute("/admin/registro-lavori/")({
  component: AdminWorkLogs,
});
