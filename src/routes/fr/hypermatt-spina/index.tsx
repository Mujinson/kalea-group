import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/fr/hypermatt-spina/")({
  component: () => (
    <Navigate to="/fr/parquet" replace />
  ),
});
