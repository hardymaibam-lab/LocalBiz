import { createFileRoute } from "@tanstack/react-router";
import { AdminModerationPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/admin/moderation")({
  head: () => ({
    meta: [
      { title: "Content moderation — LocalBiz administration" },
      {
        name: "description",
        content:
          "Review real business profiles and product listings before they appear publicly.",
      },
      { property: "og:title", content: "Content moderation — LocalBiz administration" },
      { property: "og:description", content: "Review real business profiles and product listings before they appear publicly." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminModerationPage,
});
