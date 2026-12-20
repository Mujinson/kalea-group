import { createFileRoute } from "@tanstack/react-router";
import PricingParquet from "@/pages/admin/strumenti/PricingParquet";

export const Route = createFileRoute("/admin/strumenti/pricing-parquet/")({
  component: PricingParquet,
});
