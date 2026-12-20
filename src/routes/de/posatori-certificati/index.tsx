import { createFileRoute } from "@tanstack/react-router";
import Layout from "@/components/Layout";
import PosatoriCertificati from "@/pages/PosatoriCertificati";
import { SEOHandler } from "@/components/RouteHelpers";

export const Route = createFileRoute("/de/posatori-certificati/")({
  component: () => (
    <><SEOHandler /><Layout><PosatoriCertificati /></Layout></>
  ),
});
