import { createFileRoute } from "@tanstack/react-router";

const run = async ({ request }: { request: Request }) =>
  (await import("@/lib/api/route-cost.server")).handler(request);

export const Route = createFileRoute("/api/route-cost")({
  server: { handlers: { POST: run, OPTIONS: run } },
});
