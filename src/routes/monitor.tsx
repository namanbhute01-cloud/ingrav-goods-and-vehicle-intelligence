import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/ingrav/DashboardPage";

export const Route = createFileRoute("/monitor")({
  component: () => <DashboardPage page="monitor" />,
  head: () => ({ meta: [{ title: "Live Vehicle Monitor | INGRAV" }, { name: "description", content: "Review camera previews and vehicle observations." }, { property: "og:title", content: "Live Vehicle Monitor | INGRAV" }, { property: "og:description", content: "Review camera previews and vehicle observations." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
});