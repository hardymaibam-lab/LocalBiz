import { createFileRoute } from "@tanstack/react-router";
import { ProductDetailPage } from "@/components/localbiz/pages";

export const Route = createFileRoute("/product/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.replaceAll("-", " ")} — LocalBiz` },
      {
        name: "description",
        content:
          "Explore locally made and grown products from independent businesses across Karnataka.",
      },
      { property: "og:title", content: `${params.slug.replaceAll("-", " ")} — LocalBiz` },
      {
        property: "og:description",
        content: "Discover locally made finds from independent businesses across Karnataka.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductRoute,
});

function ProductRoute() {
  const { slug } = Route.useParams();
  return <ProductDetailPage slug={slug} />;
}
