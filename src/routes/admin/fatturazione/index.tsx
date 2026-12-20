import { createFileRoute } from "@tanstack/react-router";
import AdminFatturazione from "@/pages/admin/AdminFatturazione";

export const Route = createFileRoute("/admin/fatturazione/")({
  component: AdminFatturazione,
});
