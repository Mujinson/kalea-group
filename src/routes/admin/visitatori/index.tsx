import { createFileRoute } from "@tanstack/react-router";
import AdminVisitatori from "@/pages/admin/AdminVisitatori";

export const Route = createFileRoute("/admin/visitatori/")({
  component: AdminVisitatori,
});
