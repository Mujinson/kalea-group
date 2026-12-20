import { createFileRoute } from "@tanstack/react-router";

const run = async ({ request }: { request: Request }) =>
  (await import("@/lib/api/track-visit.server")).handler(request);

export const Route = createFileRoute("/api/track-visit")({
  server: { handlers: { POST: run, OPTIONS: run } },
});
