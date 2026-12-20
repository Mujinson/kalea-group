import { createFileRoute } from "@tanstack/react-router";
import AdminDocumenti from "@/pages/admin/AdminDocumenti";

export const Route = createFileRoute("/admin/documenti/")({
  component: AdminDocumenti,
});
