import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const AdminVisualizerTextures = lazy(() => import("@/pages/admin/catalog/VisualizerTextures"));

export const Route = createFileRoute("/admin/catalogo/texture-visualizzatore/")({
  component: () => (
    <ClientOnly fallback={null}><Suspense fallback={null}><AdminVisualizerTextures /></Suspense></ClientOnly>
  ),
});
