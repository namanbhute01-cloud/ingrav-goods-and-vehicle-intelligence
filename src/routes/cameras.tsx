import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/ingrav/DashboardPage";

export const Route = createFileRoute("/cameras")({
  component: () => <DashboardPage page="cameras" />,
  head: () => ({ meta: [{ title: "Camera Configuration | INGRAV" }, { name: "description", content: "Manage video sources and region-of-interest settings." }, { property: "og:title", content: "Camera Configuration | INGRAV" }, { property: "og:description", content: "Manage video sources and region-of-interest settings." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
});