import { createFileRoute } from "@tanstack/react-router";
import AdminLangRedirect from "@/pages/admin/AdminLangRedirect";

export const Route = createFileRoute("/$lang/admin/$")({
  ssr: false,
  component: AdminLangRedirect,
});
