import { createFileRoute } from "@tanstack/react-router";
import AdminCantiereDetail from "@/pages/admin/AdminCantiereDetail";

export const Route = createFileRoute("/admin/cantieri/$id")({
  component: AdminCantiereDetail,
});
