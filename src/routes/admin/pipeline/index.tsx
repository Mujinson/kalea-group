import { createFileRoute } from "@tanstack/react-router";
import AdminPipeline from "@/pages/admin/AdminPipeline";

export const Route = createFileRoute("/admin/pipeline/")({
  component: AdminPipeline,
});
