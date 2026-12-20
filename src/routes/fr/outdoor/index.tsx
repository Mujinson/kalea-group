import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/fr/outdoor/")({
  component: () => (
    <Navigate to="/fr/externo" replace />
  ),
});
