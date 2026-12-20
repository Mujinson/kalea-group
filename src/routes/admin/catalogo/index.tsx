import { createFileRoute } from "@tanstack/react-router";
import AdminCatalog from "@/pages/admin/AdminCatalog";

export const Route = createFileRoute("/admin/catalogo/")({
  component: AdminCatalog,
});
