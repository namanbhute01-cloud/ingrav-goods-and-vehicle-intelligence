import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/ingrav/DashboardPage";

export const Route = createFileRoute("/evidence")({
  component: () => <DashboardPage page="evidence" />,
  head: () => ({ meta: [{ title: "Evidence Library | INGRAV" }, { name: "description", content: "Browse stored detection images and evidence records." }, { property: "og:title", content: "Evidence Library | INGRAV" }, { property: "og:description", content: "Browse stored detection images and evidence records." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
});