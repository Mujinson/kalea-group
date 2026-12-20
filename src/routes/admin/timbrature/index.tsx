import { createFileRoute } from "@tanstack/react-router";
import AdminTimbrature from "@/pages/admin/AdminTimbrature";

export const Route = createFileRoute("/admin/timbrature/")({
  component: AdminTimbrature,
});
