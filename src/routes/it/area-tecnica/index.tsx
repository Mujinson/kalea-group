import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/it/area-tecnica/")({
  component: () => (
    <Navigate to="/it/contatti" replace />
  ),
});
