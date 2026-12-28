import { createFileRoute } from "@tanstack/react-router";
import { AdminUsersPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/admin/users")({
  head: () => ({
    meta: [
      { title: "User management — LocalBiz administration" },
      {
        name: "description",
        content: "Review and manage registered LocalBiz community accounts.",
      },
      { property: "og:title", content: "User management — LocalBiz administration" },
      { property: "og:description", content: "Review and manage registered LocalBiz community accounts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminUsersPage,
});
