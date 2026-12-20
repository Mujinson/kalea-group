import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/")({
  ssr: false,
  component: () => (
    <Navigate to="/it" replace />
  ),
});
