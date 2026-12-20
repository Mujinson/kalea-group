import { createFileRoute } from "@tanstack/react-router";
import BlogPostPage from "@/pages/BlogPost";
import Layout from "@/components/Layout";

export const Route = createFileRoute("/it/blog/$slug")({
  component: () => (
    <Layout><BlogPostPage /></Layout>
  ),
});
