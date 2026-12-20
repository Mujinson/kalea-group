import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/it/sopralluogo-gratuito/")({
  component: () => (
    <Navigate to="/it/sopralluogo" replace />
  ),
});
