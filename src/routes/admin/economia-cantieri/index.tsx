import { createFileRoute } from "@tanstack/react-router";
import EconomiaCantieri from "@/pages/admin/cantieri/EconomiaCantieri";

export const Route = createFileRoute("/admin/economia-cantieri/")({
  component: EconomiaCantieri,
});
