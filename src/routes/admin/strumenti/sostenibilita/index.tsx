import { createFileRoute } from "@tanstack/react-router";
import Sostenibilita from "@/pages/admin/strumenti/Sostenibilita";

export const Route = createFileRoute("/admin/strumenti/sostenibilita/")({
  component: Sostenibilita,
});
