import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/en/biowall/$slug")({
  component: () => (
    <Navigate to="/en/cladding" replace />
  ),
});
