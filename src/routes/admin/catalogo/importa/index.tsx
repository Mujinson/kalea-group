import { createFileRoute } from "@tanstack/react-router";
import CatalogImport from "@/pages/admin/catalog/CatalogImport";

export const Route = createFileRoute("/admin/catalogo/importa/")({
  component: CatalogImport,
});
