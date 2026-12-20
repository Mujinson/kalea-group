import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";
import Termini from "@/pages/Termini";

export const Route = createFileRoute("/it/termini/")({
  component: () => (
    <><SEOHandler /><Layout><Termini /></Layout></>
  ),
});
