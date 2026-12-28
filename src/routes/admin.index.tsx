import { createFileRoute } from "@tanstack/react-router";
import { AdminOverviewPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Community overview — LocalBiz administration" },
      {
        name: "description",
        content:
          "Review current LocalBiz member, business, listing, and moderation totals.",
      },
      { property: "og:title", content: "Community overview — LocalBiz administration" },
      { property: "og:description", content: "Review current LocalBiz member, business, listing, and moderation totals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminOverviewPage,
});
