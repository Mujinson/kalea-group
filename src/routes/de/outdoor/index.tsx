import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/de/outdoor/")({
  component: () => (
    <Navigate to="/de/externo" replace />
  ),
});
