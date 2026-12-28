import { createFileRoute } from "@tanstack/react-router";
import { VendorBusinessPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/vendor/business")({
  head: () => ({
    meta: [
      { title: "Business profile — LocalBiz" },
      {
        name: "description",
        content: "Update your LocalBiz business profile, contact details, and storefront photos.",
      },
      { property: "og:title", content: "Business profile — LocalBiz" },
      { property: "og:description", content: "Update your LocalBiz business profile, contact details, and storefront photos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VendorBusinessPage,
});
