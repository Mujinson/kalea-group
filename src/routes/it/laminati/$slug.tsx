import { createFileRoute } from "@tanstack/react-router";
import LaminatoCollectionDetail from "@/pages/LaminatoCollectionDetail";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/it/laminati/$slug")({
  component: () => (
    <><SEOHandler /><Layout><LaminatoCollectionDetail /></Layout></>
  ),
});
