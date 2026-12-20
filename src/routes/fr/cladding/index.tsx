import { createFileRoute } from "@tanstack/react-router";
import Cladding from "@/pages/Cladding";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/fr/cladding/")({
  component: () => (
    <><SEOHandler /><Layout><Cladding /></Layout></>
  ),
});
