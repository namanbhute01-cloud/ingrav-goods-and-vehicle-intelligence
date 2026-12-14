import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/ingrav/DashboardPage";

export const Route = createFileRoute("/detections")({
  component: () => <DashboardPage page="detections" />,
  head: () => ({ meta: [{ title: "Detection Records | INGRAV" }, { name: "description", content: "Search and inspect vehicle observation records." }, { property: "og:title", content: "Detection Records | INGRAV" }, { property: "og:description", content: "Search and inspect vehicle observation records." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
});