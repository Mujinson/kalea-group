import { createFileRoute } from "@tanstack/react-router";
import AdminCosts from "@/pages/admin/AdminCosts";

export const Route = createFileRoute("/admin/costi/")({
  component: AdminCosts,
});
