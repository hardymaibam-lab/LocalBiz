import { createFileRoute } from "@tanstack/react-router";
import { BusinessDetailPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/business/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.replaceAll("-", " ")} — LocalBiz` },
      {
        name: "description",
        content:
          "Meet an independent local business in Karnataka. Explore its story, location, and locally made finds.",
      },
      { property: "og:title", content: `${params.slug.replaceAll("-", " ")} — LocalBiz` },
      {
        property: "og:description",
        content: "Discover an independent local business and locally made finds across Karnataka.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BusinessRoute,
});

function BusinessRoute() {
  const { slug } = Route.useParams();
  return <BusinessDetailPage slug={slug} />;
}
