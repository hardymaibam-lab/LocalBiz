import { createFileRoute } from "@tanstack/react-router";
import { ExplorePage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Explore local businesses in Karnataka — LocalBiz" },
      {
        name: "description",
        content:
          "Explore independent shops, makers, local services, and fresh finds across Karnataka.",
      },
      { property: "og:title", content: "Explore local businesses in Karnataka — LocalBiz" },
      {
        property: "og:description",
        content: "Find independent shops, makers, and local services around your neighbourhood.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ExplorePage,
});
