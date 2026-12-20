import { createFileRoute } from "@tanstack/react-router";
import KaleaElements from "@/pages/KaleaElements";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/en/kalea-elements/")({
  component: () => (
    <><SEOHandler /><Layout><KaleaElements /></Layout></>
  ),
});
