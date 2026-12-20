import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/en/ceramiche-interni/")({
  component: () => (
    <Navigate to="/en" replace />
  ),
});
