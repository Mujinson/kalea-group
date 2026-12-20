import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import RichiediSopralluogo from "@/pages/RichiediSopralluogo";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/de/sopralluogo/")({
  component: () => (
    <><SEOHandler /><Layout><RichiediSopralluogo /></Layout></>
  ),
});
