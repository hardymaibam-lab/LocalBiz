import { createFileRoute } from "@tanstack/react-router";
import { VendorProductsPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/vendor/products")({
  head: () => ({
    meta: [
      { title: "Product catalogue — LocalBiz" },
      {
        name: "description",
        content: "Add, update, and remove products from your LocalBiz storefront.",
      },
      { property: "og:title", content: "Product catalogue — LocalBiz" },
      { property: "og:description", content: "Add, update, and remove products from your LocalBiz storefront." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VendorProductsPage,
});
