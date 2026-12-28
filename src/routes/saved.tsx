import { createFileRoute } from "@tanstack/react-router";
import { SavedListingsPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved listings — LocalBiz Karnataka" },
      { name: "description", content: "See the Karnataka businesses and products you have saved on LocalBiz." },
      { property: "og:title", content: "Saved listings — LocalBiz Karnataka" },
      { property: "og:description", content: "Your saved local businesses and products on LocalBiz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SavedListingsPage,
});