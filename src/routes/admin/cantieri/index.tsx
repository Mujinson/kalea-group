import { createFileRoute } from "@tanstack/react-router";
import AdminCantieri from "@/pages/admin/AdminCantieri";

export const Route = createFileRoute("/admin/cantieri/")({
  component: AdminCantieri,
});
