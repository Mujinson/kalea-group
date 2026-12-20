import { createFileRoute } from "@tanstack/react-router";
import CatalogAuditLog from "@/pages/admin/catalog/CatalogAuditLog";

export const Route = createFileRoute("/admin/catalogo/storico/")({
  component: CatalogAuditLog,
});
