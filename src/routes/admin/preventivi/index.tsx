import { createFileRoute } from "@tanstack/react-router";
import AdminQuotes from "@/pages/admin/AdminQuotes";

export const Route = createFileRoute("/admin/preventivi/")({
  component: AdminQuotes,
});
