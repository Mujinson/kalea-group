import { createFileRoute } from "@tanstack/react-router";
import Externo from "@/pages/Externo";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/de/externo/")({
  component: () => (
    <><SEOHandler /><Layout><Externo /></Layout></>
  ),
});
