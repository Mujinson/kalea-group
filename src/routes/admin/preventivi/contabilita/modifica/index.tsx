import { createFileRoute } from "@tanstack/react-router";
import CreaContabilita from "@/pages/admin/strumenti/CreaContabilita";

export const Route = createFileRoute("/admin/preventivi/contabilita/modifica/")({
  component: CreaContabilita,
});
