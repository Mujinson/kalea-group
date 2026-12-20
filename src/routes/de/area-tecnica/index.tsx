import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/de/area-tecnica/")({
  component: () => (
    <Navigate to="/de/contatti" replace />
  ),
});
