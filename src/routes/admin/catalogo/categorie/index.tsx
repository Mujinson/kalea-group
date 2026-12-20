import { createFileRoute } from "@tanstack/react-router";
import CatalogCategories from "@/pages/admin/catalog/CatalogCategories";

export const Route = createFileRoute("/admin/catalogo/categorie/")({
  component: CatalogCategories,
});
