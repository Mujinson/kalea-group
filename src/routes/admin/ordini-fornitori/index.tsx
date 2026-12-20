import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const AdminOrdiniFornitori = lazy(() => import("@/pages/admin/AdminOrdiniFornitori"));

export const Route = createFileRoute("/admin/ordini-fornitori/")({
  component: () => (
    <ClientOnly fallback={null}><Suspense fallback={null}><AdminOrdiniFornitori /></Suspense></ClientOnly>
  ),
});
