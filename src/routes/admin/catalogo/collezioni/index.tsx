import { createFileRoute } from "@tanstack/react-router";
import CatalogCollections from "@/pages/admin/catalog/CatalogCollections";

export const Route = createFileRoute("/admin/catalogo/collezioni/")({
  component: CatalogCollections,
});
