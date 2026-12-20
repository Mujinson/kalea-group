import { createFileRoute } from "@tanstack/react-router";
import Disiscrizione from "@/pages/Disiscrizione";

export const Route = createFileRoute("/disiscrizione/")({
  ssr: false,
  component: Disiscrizione,
});
