import { createFileRoute } from "@tanstack/react-router";
import { VendorSettingsPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/vendor/settings")({
  head: () => ({
    meta: [
      { title: "Workspace settings — LocalBiz" },
      {
        name: "description",
        content: "Review LocalBiz business visibility and notification settings.",
      },
      { property: "og:title", content: "Workspace settings — LocalBiz" },
      { property: "og:description", content: "Review LocalBiz business visibility and notification settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VendorSettingsPage,
});
