import { createFileRoute } from "@tanstack/react-router";
import AdminContabilita from "@/pages/admin/AdminContabilita";

export const Route = createFileRoute("/admin/contabilita/")({
  component: AdminContabilita,
});
