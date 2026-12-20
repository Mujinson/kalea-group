import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import ParquetCollectionDetail from "@/pages/ParquetCollectionDetail";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/fr/parquet/$slug")({
  component: () => (
    <><SEOHandler /><Layout><ParquetCollectionDetail /></Layout></>
  ),
});
