import { createFileRoute } from "@tanstack/react-router";
import CatalogPrices from "@/pages/admin/catalog/CatalogPrices";

export const Route = createFileRoute("/admin/catalogo/prezzi/")({
  component: CatalogPrices,
});
