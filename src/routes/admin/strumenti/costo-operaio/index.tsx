import { createFileRoute } from "@tanstack/react-router";
import CostoOperaio from "@/pages/admin/strumenti/CostoOperaio";

export const Route = createFileRoute("/admin/strumenti/costo-operaio/")({
  component: CostoOperaio,
});
