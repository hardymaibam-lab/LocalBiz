import { createFileRoute } from "@tanstack/react-router";
import { RegisterPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Join LocalBiz — Your local community guide" },
      {
        name: "description",
        content:
          "Create a LocalBiz account to discover independent Karnataka businesses or share your own shop.",
      },
      { property: "og:title", content: "Join LocalBiz — Your local community guide" },
      {
        property: "og:description",
        content: "Join a community-first guide to independent businesses across Karnataka.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RegisterPage,
});
