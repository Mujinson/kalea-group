import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import Parquet from "@/pages/Parquet";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/en/parquet/")({
  component: () => (
    <><SEOHandler /><Layout><Parquet /></Layout></>
  ),
});
