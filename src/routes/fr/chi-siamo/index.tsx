import { createFileRoute } from "@tanstack/react-router";
import ChiSiamo from "@/pages/ChiSiamo";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/fr/chi-siamo/")({
  component: () => (
    <><SEOHandler /><Layout><ChiSiamo /></Layout></>
  ),
});
