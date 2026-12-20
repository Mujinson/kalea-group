import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";
import ServizioDetail from "@/pages/ServizioDetail";

export const Route = createFileRoute("/fr/servizi/$slug")({
  component: () => (
    <><SEOHandler /><Layout><ServizioDetail /></Layout></>
  ),
});
