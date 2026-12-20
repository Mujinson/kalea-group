import { createFileRoute } from "@tanstack/react-router";
import ListinoPubblico from "@/pages/admin/strumenti/ListinoPubblico";

export const Route = createFileRoute("/admin/strumenti/listino-pubblico/")({
  component: ListinoPubblico,
});
