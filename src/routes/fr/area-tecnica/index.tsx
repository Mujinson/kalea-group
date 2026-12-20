import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/fr/area-tecnica/")({
  component: () => (
    <Navigate to="/fr/contatti" replace />
  ),
});
