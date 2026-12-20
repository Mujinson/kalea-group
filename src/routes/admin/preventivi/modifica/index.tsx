import { createFileRoute } from "@tanstack/react-router";
import CreaPreventivo from "@/pages/admin/strumenti/CreaPreventivo";

export const Route = createFileRoute("/admin/preventivi/modifica/")({
  component: CreaPreventivo,
});
