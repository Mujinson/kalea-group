import { createFileRoute } from "@tanstack/react-router";
import PricingFlow from "@/pages/admin/strumenti/PricingFlow";

export const Route = createFileRoute("/admin/strumenti/pricing-flow/")({
  component: PricingFlow,
});
