import { createFileRoute } from "@tanstack/react-router";
import AdminSopralluoghi from "@/pages/admin/AdminSopralluoghi";

export const Route = createFileRoute("/admin/sopralluoghi/")({
  component: AdminSopralluoghi,
});
