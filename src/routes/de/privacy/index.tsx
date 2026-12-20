import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import Privacy from "@/pages/Privacy";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/de/privacy/")({
  component: () => (
    <><SEOHandler /><Layout><Privacy /></Layout></>
  ),
});
