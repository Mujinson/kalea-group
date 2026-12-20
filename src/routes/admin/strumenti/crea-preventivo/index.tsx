import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/admin/strumenti/crea-preventivo/")({
  component: () => (
    <Navigate to="/admin/preventivi/nuovo" replace />
  ),
});
