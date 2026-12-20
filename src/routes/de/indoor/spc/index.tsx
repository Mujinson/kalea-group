import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/de/indoor/spc/")({
  component: () => (
    <Navigate to="/de/parquet" replace />
  ),
});
