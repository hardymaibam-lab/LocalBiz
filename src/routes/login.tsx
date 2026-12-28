import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in to LocalBiz" },
      {
        name: "description",
        content: "Log in to LocalBiz to discover local businesses or manage your independent shop.",
      },
      { property: "og:title", content: "Log in to LocalBiz" },
      { property: "og:description", content: "Access your LocalBiz community account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});
