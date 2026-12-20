import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";
import SustainabilityMaintenance from "@/pages/SustainabilityMaintenance";

export const Route = createFileRoute("/it/sostenibilita/manutenzione/")({
  component: () => (
    <><SEOHandler /><Layout><SustainabilityMaintenance /></Layout></>
  ),
});
