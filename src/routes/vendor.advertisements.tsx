import { createFileRoute } from "@tanstack/react-router";
import { VendorAdsPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/vendor/advertisements")({
  head: () => ({
    meta: [
      { title: "Advertisements — LocalBiz" },
      {
        name: "description",
        content:
          "Create and manage promotions for your LocalBiz storefront.",
      },
      { property: "og:title", content: "Advertisements — LocalBiz" },
      { property: "og:description", content: "Create and manage promotions for your LocalBiz storefront." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VendorAdsPage,
});
