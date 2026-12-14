import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/ingrav/DashboardPage";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Operations Overview | INGRAV" },
      { name: "description", content: "A clear view of vehicle observations, inbound records and system health." },
      { property: "og:title", content: "Operations Overview | INGRAV" },
      { property: "og:description", content: "A clear view of vehicle observations, inbound records and system health." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function Index() {
  return <DashboardPage page="overview" />;
}
