import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";
import SustainabilityDurability from "@/pages/SustainabilityDurability";

export const Route = createFileRoute("/en/sostenibilita/lunga-durata/")({
  component: () => (
    <><SEOHandler /><Layout><SustainabilityDurability /></Layout></>
  ),
});
