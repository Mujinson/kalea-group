import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import LocalZones from "@/pages/LocalZones";

export const Route = createFileRoute("/it/zone/")({
  component: () => (
    <Layout><LocalZones /></Layout>
  ),
});
