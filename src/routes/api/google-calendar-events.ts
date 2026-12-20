import { createFileRoute } from "@tanstack/react-router";

const run = async ({ request }: { request: Request }) =>
  (await import("@/lib/api/google-calendar-events.server")).handler(request);

export const Route = createFileRoute("/api/google-calendar-events")({
  server: { handlers: { POST: run, OPTIONS: run } },
});
