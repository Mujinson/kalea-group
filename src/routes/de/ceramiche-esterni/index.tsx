import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/de/ceramiche-esterni/")({
  component: () => (
    <Navigate to="/de" replace />
  ),
});
