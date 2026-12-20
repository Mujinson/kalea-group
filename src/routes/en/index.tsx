import { createFileRoute } from "@tanstack/react-router";
import Home from "@/pages/Home";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/en/")({
  component: () => (
    <><SEOHandler /><Layout><Home /></Layout></>
  ),
});
