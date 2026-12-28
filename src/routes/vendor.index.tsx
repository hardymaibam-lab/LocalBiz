import { createFileRoute } from "@tanstack/react-router";
import { VendorOverviewPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/vendor/")({
  head: () => ({
    meta: [
      { title: "Business overview — LocalBiz" },
      {
        name: "description",
        content: "Manage your LocalBiz storefront, review actual listing activity, and respond to customer enquiries.",
      },
      { property: "og:title", content: "Business overview — LocalBiz" },
      { property: "og:description", content: "Manage your LocalBiz storefront, review actual listing activity, and respond to customer enquiries." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VendorOverviewPage,
});
