import { createFileRoute } from "@tanstack/react-router";
import AdminFornitori from "@/pages/admin/AdminFornitori";

export const Route = createFileRoute("/admin/fornitori/")({
  component: AdminFornitori,
});
