import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/it/biowall/$slug")({
  component: () => (
    <Navigate to="/it/cladding" replace />
  ),
});
