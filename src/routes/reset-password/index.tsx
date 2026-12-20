import { createFileRoute } from "@tanstack/react-router";
import AdminResetPassword from "@/pages/admin/AdminResetPassword";

export const Route = createFileRoute("/reset-password/")({
  ssr: false,
  component: AdminResetPassword,
});
