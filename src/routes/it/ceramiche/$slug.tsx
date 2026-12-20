import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/it/ceramiche/$slug")({
  component: () => (
    <Navigate to="/it" replace />
  ),
});
