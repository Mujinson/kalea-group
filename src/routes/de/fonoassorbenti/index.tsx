import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/de/fonoassorbenti/")({
  component: () => (
    <Navigate to="/de" replace />
  ),
});
