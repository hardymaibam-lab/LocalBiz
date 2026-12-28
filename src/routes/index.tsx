import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LocalBiz — Discover local businesses in Karnataka" },
      {
        name: "description",
        content:
          "Meet independent shops, makers, and local services across Karnataka. Discover good things made, grown, and baked close to home.",
      },
      { property: "og:title", content: "LocalBiz — Discover local businesses in Karnataka" },
      {
        property: "og:description",
        content:
          "A neighbourhood guide to independent businesses, makers, and local finds across Karnataka.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});
