import { createFileRoute } from "@tanstack/react-router";
import DiscoverKalea from "@/pages/DiscoverKalea";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/en/discover-kalea/")({
  component: () => (
    <><SEOHandler /><Layout><DiscoverKalea /></Layout></>
  ),
});
