import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import Layout from "@/components/Layout";
import { SEOHandler } from "@/components/RouteHelpers";

const Visualizzatore = lazy(() => import("@/pages/Visualizzatore"));

export const Route = createFileRoute("/it/visualizzatore/")({
  component: () => (
    <><SEOHandler /><Layout><ClientOnly fallback={null}><Suspense fallback={null}><Visualizzatore /></Suspense></ClientOnly></Layout></>
  ),
});
