import { createFileRoute } from "@tanstack/react-router";
import Contatti from "@/pages/Contatti";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/it/contatti/")({
  component: () => (
    <><SEOHandler /><Layout><Contatti /></Layout></>
  ),
});
