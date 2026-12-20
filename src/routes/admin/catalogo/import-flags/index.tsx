import { createFileRoute } from "@tanstack/react-router";
import CatalogImportFlags from "@/pages/admin/catalog/CatalogImportFlags";

export const Route = createFileRoute("/admin/catalogo/import-flags/")({
  component: CatalogImportFlags,
});
