import { createFileRoute } from "@tanstack/react-router";

const run = async ({ request }: { request: Request }) =>
  (await import("@/lib/api/voice-transcribe.server")).handler(request);

export const Route = createFileRoute("/api/voice-transcribe")({
  server: { handlers: { POST: run, OPTIONS: run } },
});
