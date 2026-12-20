import { createFileRoute } from "@tanstack/react-router";
import AdminCommissions from "@/pages/admin/AdminCommissions";

export const Route = createFileRoute("/admin/commissioni/")({
  component: AdminCommissions,
});
