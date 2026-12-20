import { createFileRoute } from "@tanstack/react-router";
import CantieriMateriali from "@/pages/admin/cantieri/CantieriMateriali";

export const Route = createFileRoute("/admin/cantieri-materiali/")({
  component: CantieriMateriali,
});
