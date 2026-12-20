import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";
import Sopraelevati from "@/pages/Sopraelevati";

export const Route = createFileRoute("/it/sopraelevati/")({
  component: () => (
    <><SEOHandler /><Layout><Sopraelevati /></Layout></>
  ),
});
