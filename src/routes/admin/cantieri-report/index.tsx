import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/admin/cantieri-report/")({
  component: () => (
    <Navigate to="/admin/economia-cantieri?tab=report" replace />
  ),
});
