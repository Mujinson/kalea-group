import { createFileRoute } from "@tanstack/react-router";
import AdminPlanner from "@/pages/admin/AdminPlanner";

export const Route = createFileRoute("/admin/planner/")({
  component: AdminPlanner,
});
