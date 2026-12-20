import { createFileRoute } from "@tanstack/react-router";
import Contatti from "@/pages/Contatti";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/en/contatti/")({
  component: () => (
    <><SEOHandler /><Layout><Contatti /></Layout></>
  ),
});
