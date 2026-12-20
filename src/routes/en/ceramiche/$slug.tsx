import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/en/ceramiche/$slug")({
  component: () => (
    <Navigate to="/en" replace />
  ),
});
