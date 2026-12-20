import { createFileRoute } from "@tanstack/react-router";
import CatalogBrands from "@/pages/admin/catalog/CatalogBrands";

export const Route = createFileRoute("/admin/catalogo/marche/")({
  component: CatalogBrands,
});
