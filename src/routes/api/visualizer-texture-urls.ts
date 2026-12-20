import { createFileRoute } from "@tanstack/react-router";

const run = async ({ request }: { request: Request }) =>
  (await import("@/lib/api/visualizer-texture-urls.server")).handler(request);

export const Route = createFileRoute("/api/visualizer-texture-urls")({
  server: { handlers: { POST: run, OPTIONS: run } },
});
