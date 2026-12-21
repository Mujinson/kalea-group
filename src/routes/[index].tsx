import { createFileRoute, redirect } from "@tanstack/react-router";

// The editor can retain /index from before the file-based routing migration.
export const Route = createFileRoute("/index")({
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});