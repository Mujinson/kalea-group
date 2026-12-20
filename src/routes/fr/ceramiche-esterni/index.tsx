import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/fr/ceramiche-esterni/")({
  component: () => (
    <Navigate to="/fr" replace />
  ),
});
