import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import LocalLanding from "@/pages/LocalLanding";

export const Route = createFileRoute("/it/zone/$slug")({
  component: () => (
    <Layout><LocalLanding /></Layout>
  ),
});
