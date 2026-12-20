import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import Normative from "@/pages/Normative";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/fr/normative/")({
  component: () => (
    <><SEOHandler /><Layout><Normative /></Layout></>
  ),
});
