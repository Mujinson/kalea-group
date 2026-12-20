import { createFileRoute } from "@tanstack/react-router";
import Blog from "@/pages/Blog";
import Layout from "@/components/Layout";

export const Route = createFileRoute("/it/blog/")({
  component: () => (
    <Layout><Blog /></Layout>
  ),
});
