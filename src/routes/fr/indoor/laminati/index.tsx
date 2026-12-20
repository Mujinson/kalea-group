import { createFileRoute } from "@tanstack/react-router";
import IndoorLaminati from "@/pages/IndoorLaminati";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/fr/indoor/laminati/")({
  component: () => (
    <><SEOHandler /><Layout><IndoorLaminati /></Layout></>
  ),
});
