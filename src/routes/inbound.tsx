import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/ingrav/DashboardPage";

export const Route = createFileRoute("/inbound")({
  component: () => <DashboardPage page="inbound" />,
  head: () => ({ meta: [{ title: "Inbound Goods Records | INGRAV" }, { name: "description", content: "Review inbound visit records and verification state." }, { property: "og:title", content: "Inbound Goods Records | INGRAV" }, { property: "og:description", content: "Review inbound visit records and verification state." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
});