import { createFileRoute } from "@tanstack/react-router";
import WorkerDetail from "@/pages/admin/cantieri/WorkerDetail";

export const Route = createFileRoute("/admin/cantieri-operai/$id")({
  component: WorkerDetail,
});
