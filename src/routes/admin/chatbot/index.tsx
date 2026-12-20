import { createFileRoute } from "@tanstack/react-router";
import AdminChatbot from "@/pages/admin/AdminChatbot";

export const Route = createFileRoute("/admin/chatbot/")({
  component: AdminChatbot,
});
