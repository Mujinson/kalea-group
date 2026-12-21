import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

// The editor can retain /index from before the file-based routing migration.
// Move on in the browser, like "/": a server redirect drops the query string
// the preview is opened with, and the mobile preview then fails to load.
export const Route = createFileRoute("/index")({
  ssr: false,
  component: () => <Navigate to="/it" replace />,
});
