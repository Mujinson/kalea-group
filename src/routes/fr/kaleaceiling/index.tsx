import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/fr/kaleaceiling/")({
  component: () => (
    <Navigate to="/fr/cladding" replace />
  ),
});
