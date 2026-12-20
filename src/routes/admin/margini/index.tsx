import { createFileRoute } from "@tanstack/react-router";
import AdminMargini from "@/pages/admin/AdminMargini";

export const Route = createFileRoute("/admin/margini/")({
  component: AdminMargini,
});
