import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/de/hypermatt-55/")({
  component: () => (
    <Navigate to="/de/parquet" replace />
  ),
});
