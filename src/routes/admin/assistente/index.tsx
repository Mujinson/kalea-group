import { createFileRoute } from "@tanstack/react-router";
import AssistenteGabriel from "@/pages/admin/AssistenteGabriel";

export const Route = createFileRoute("/admin/assistente/")({
  component: AssistenteGabriel,
});
