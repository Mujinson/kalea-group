import { createFileRoute } from "@tanstack/react-router";
import AdminTimeOff from "@/pages/admin/AdminTimeOff";

export const Route = createFileRoute("/admin/ferie/")({
  component: AdminTimeOff,
});
