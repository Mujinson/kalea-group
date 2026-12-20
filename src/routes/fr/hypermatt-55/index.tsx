import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/fr/hypermatt-55/")({
  component: () => (
    <Navigate to="/fr/parquet" replace />
  ),
});
