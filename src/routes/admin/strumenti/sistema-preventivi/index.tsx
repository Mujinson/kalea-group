import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/admin/strumenti/sistema-preventivi/")({
  component: () => (
    <Navigate to="/admin/preventivi/nuovo" replace />
  ),
});
