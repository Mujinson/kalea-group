import { createFileRoute } from "@tanstack/react-router";
import PricingKronos from "@/pages/admin/strumenti/PricingKronos";

export const Route = createFileRoute("/admin/strumenti/pricing-kronos/")({
  component: PricingKronos,
});
