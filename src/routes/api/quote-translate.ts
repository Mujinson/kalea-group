import { createFileRoute } from "@tanstack/react-router";

const run = async ({ request }: { request: Request }) =>
  (await import("@/lib/api/quote-translate.server")).handler(request);

export const Route = createFileRoute("/api/quote-translate")({
  server: { handlers: { POST: run, OPTIONS: run } },
});
