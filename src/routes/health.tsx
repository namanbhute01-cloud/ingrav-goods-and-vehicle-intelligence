import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/ingrav/DashboardPage";

export const Route = createFileRoute("/health")({
  component: () => <DashboardPage page="health" />,
  head: () => ({ meta: [{ title: "System Health | INGRAV" }, { name: "description", content: "Review service connectivity, storage and processing readiness." }, { property: "og:title", content: "System Health | INGRAV" }, { property: "og:description", content: "Review service connectivity, storage and processing readiness." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
});