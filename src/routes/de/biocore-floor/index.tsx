import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/de/biocore-floor/")({
  component: () => (
    <Navigate to="/de/parquet" replace />
  ),
});
