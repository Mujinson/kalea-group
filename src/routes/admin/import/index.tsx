import { createFileRoute } from "@tanstack/react-router";
import AdminImport from "@/pages/admin/AdminImport";

export const Route = createFileRoute("/admin/import/")({
  component: AdminImport,
});
