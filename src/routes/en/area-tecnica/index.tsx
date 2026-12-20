import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/en/area-tecnica/")({
  component: () => (
    <Navigate to="/en/contatti" replace />
  ),
});
