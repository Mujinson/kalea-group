import { createFileRoute } from "@tanstack/react-router";
import CatalogPriceLists from "@/pages/admin/catalog/CatalogPriceLists";

export const Route = createFileRoute("/admin/catalogo/listini/")({
  component: CatalogPriceLists,
});
