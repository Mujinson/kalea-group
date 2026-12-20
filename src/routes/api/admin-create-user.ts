import { createFileRoute } from "@tanstack/react-router";

const run = async ({ request }: { request: Request }) =>
  (await import("@/lib/api/admin-create-user.server")).handler(request);

export const Route = createFileRoute("/api/admin-create-user")({
  server: { handlers: { POST: run, OPTIONS: run } },
});
