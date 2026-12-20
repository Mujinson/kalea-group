import { createFileRoute } from "@tanstack/react-router";
import AdminCustomers from "@/pages/admin/AdminCustomers";

export const Route = createFileRoute("/admin/clienti/")({
  component: AdminCustomers,
});
