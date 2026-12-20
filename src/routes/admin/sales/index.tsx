import { createFileRoute } from "@tanstack/react-router";
import AdminSales from "@/pages/admin/AdminSales";

export const Route = createFileRoute("/admin/sales/")({
  component: AdminSales,
});
