import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/everest/AppShell";

export const Route = createFileRoute("/app")({
  component: AppShell,
});