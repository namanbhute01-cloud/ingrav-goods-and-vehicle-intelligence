import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/ingrav/DashboardPage";

export const Route = createFileRoute("/models")({
  component: () => <DashboardPage page="models" />,
  head: () => ({ meta: [{ title: "Models & Configuration | INGRAV" }, { name: "description", content: "Review model registry and detection capability status." }, { property: "og:title", content: "Models & Configuration | INGRAV" }, { property: "og:description", content: "Review model registry and detection capability status." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
});