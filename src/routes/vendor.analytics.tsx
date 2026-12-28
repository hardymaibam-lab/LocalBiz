import { createFileRoute } from "@tanstack/react-router";
import { VendorAnalyticsPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/vendor/analytics")({
  head: () => ({
    meta: [
      { title: "Market analytics — LocalBiz" },
      {
        name: "description",
        content:
          "Review real business and product page views, customer enquiries, and listing interest.",
      },
      { property: "og:title", content: "Market analytics — LocalBiz" },
      {
        property: "og:description",
        content: "Understand how neighbours discover your local business and products.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VendorAnalyticsPage,
});
