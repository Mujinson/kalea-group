import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/discover-kalea/")({
  ssr: false,
  component: () => (
    <Navigate to="/it/discover-kalea" replace />
  ),
});
