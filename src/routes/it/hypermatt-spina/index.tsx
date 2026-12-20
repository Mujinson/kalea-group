import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/it/hypermatt-spina/")({
  component: () => (
    <Navigate to="/it/parquet" replace />
  ),
});
