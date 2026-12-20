import { createFileRoute } from "@tanstack/react-router";
import DiventaPartner from "@/pages/DiventaPartner";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/de/diventa-partner/")({
  component: () => (
    <><SEOHandler /><Layout><DiventaPartner /></Layout></>
  ),
});
