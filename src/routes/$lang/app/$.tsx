import { createFileRoute } from "@tanstack/react-router";
import AppLangRedirect from "@/pages/AppLangRedirect";

export const Route = createFileRoute("/$lang/app/$")({
  ssr: false,
  component: AppLangRedirect,
});
