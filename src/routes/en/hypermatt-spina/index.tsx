import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/en/hypermatt-spina/")({
  component: () => (
    <Navigate to="/en/parquet" replace />
  ),
});
