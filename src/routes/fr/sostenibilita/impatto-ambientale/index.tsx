import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";
import SustainabilityImpact from "@/pages/SustainabilityImpact";

export const Route = createFileRoute("/fr/sostenibilita/impatto-ambientale/")({
  component: () => (
    <><SEOHandler /><Layout><SustainabilityImpact /></Layout></>
  ),
});
