import { createFileRoute } from "@tanstack/react-router";

const run = async ({ request }: { request: Request }) =>
  (await import("@/lib/api/ai-speak.server")).handler(request);

export const Route = createFileRoute("/api/ai-speak")({
  server: { handlers: { POST: run, OPTIONS: run } },
});
