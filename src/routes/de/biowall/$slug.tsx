import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/de/biowall/$slug")({
  component: () => (
    <Navigate to="/de/cladding" replace />
  ),
});
