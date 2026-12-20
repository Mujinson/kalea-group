import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/de/kaleaceiling/")({
  component: () => (
    <Navigate to="/de/cladding" replace />
  ),
});
