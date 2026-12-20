import { createFileRoute } from "@tanstack/react-router";
import AdminLayout from "@/pages/admin/AdminLayout";

// The CRM is behind a browser-side session, so it renders in the browser only.
export const Route = createFileRoute("/admin")({
  ssr: false,
  component: () => <AdminLayout />,
});
