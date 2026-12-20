import { createFileRoute } from "@tanstack/react-router";
import PricingBerryAlloc from "@/pages/admin/strumenti/PricingBerryAlloc";

export const Route = createFileRoute("/admin/strumenti/pricing-berryalloc/")({
  component: PricingBerryAlloc,
});
