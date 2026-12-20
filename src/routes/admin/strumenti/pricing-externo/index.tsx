import { createFileRoute } from "@tanstack/react-router";
import PricingExterno from "@/pages/admin/strumenti/PricingExterno";

export const Route = createFileRoute("/admin/strumenti/pricing-externo/")({
  component: PricingExterno,
});
