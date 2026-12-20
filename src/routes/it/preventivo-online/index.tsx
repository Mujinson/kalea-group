import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import PreventivoOnline from "@/pages/PreventivoOnline";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/it/preventivo-online/")({
  component: () => (
    <><SEOHandler /><Layout><PreventivoOnline /></Layout></>
  ),
});
