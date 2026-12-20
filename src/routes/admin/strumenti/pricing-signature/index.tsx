import { createFileRoute } from "@tanstack/react-router";
import PricingSignature from "@/pages/admin/strumenti/PricingSignature";

export const Route = createFileRoute("/admin/strumenti/pricing-signature/")({
  component: PricingSignature,
});
