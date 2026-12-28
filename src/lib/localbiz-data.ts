import produceImage from "@/assets/localbiz-produce.jpg";
import textileImage from "@/assets/localbiz-textiles.jpg";
import bakeryImage from "@/assets/localbiz-bakery.jpg";
import heroImage from "@/assets/localbiz-marketplace-hero.jpg";

export type Business = {
  id?: string;
  slug: string;
  name: string;
  category: string;
  location: string;
  description: string;
  image: string;
  logo?: string | null;
  initial: string;
  accent: string;
  status?: string;
};

export type LocalProduct = {
  id?: string;
  businessId?: string;
  slug: string;
  name: string;
  price: number;
  category: string;
  business: Business;
  image: string;
  status: string;
  description?: string;
};

export type CategoryIcon = "utensils" | "sprout" | "gift" | "shirt" | "house" | "sparkles" | "cpu";

export const categories = [
  { name: "Food & bakery", icon: "utensils" },
  { name: "Fresh produce", icon: "sprout" },
  { name: "Crafts & gifts", icon: "gift" },
  { name: "Apparel", icon: "shirt" },
  { name: "Home & living", icon: "house" },
  { name: "Local services", icon: "sparkles" },
  { name: "Electronics", icon: "cpu" },
] as const;

export function getFallbackListingImage(slug: string, category: string) {
  const listing = `${slug} ${category}`.toLocaleLowerCase();
  if (listing.includes("mysuru-loom-craft")) return textileImage;
  if (listing.includes("malnad-harvest-market")) return produceImage;
  if (listing.includes("bengaluru-oven-house")) return bakeryImage;
  if (listing.includes("karavali-everyday")) return heroImage;
  if (listing.includes("handloom") || listing.includes("textile") || listing.includes("craft") || listing.includes("apparel")) return textileImage;
  if (listing.includes("produce") || listing.includes("harvest")) return produceImage;
  if (listing.includes("bakery") || listing.includes("food")) return bakeryImage;
  return heroImage;
}

export const businesses: [Business, Business, Business, Business] = [
  {
    slug: "mysuru-loom-craft",
    name: "Mysuru Loom & Craft",
    category: "Crafts & gifts",
    location: "Devaraja Market, Mysuru, Karnataka",
    description: "Small-batch handloom and craft finds inspired by Mysuru.",
    image: textileImage,
    initial: "T",
    accent: "plum",
  },
  {
    slug: "malnad-harvest-market",
    name: "Malnad Harvest Market",
    category: "Fresh produce",
    location: "Market Road, Chikkamagaluru, Karnataka",
    description: "Seasonal produce and pantry staples from the Malnad region.",
    image: produceImage,
    initial: "L",
    accent: "leaf",
  },
  {
    slug: "bengaluru-oven-house",
    name: "Bengaluru Oven House",
    category: "Food & bakery",
    location: "Basavanagudi, Bengaluru, Karnataka",
    description: "Fresh bakes and coffee from a neighbourhood bakery.",
    image: bakeryImage,
    initial: "M",
    accent: "amber",
  },
  {
    slug: "karavali-everyday",
    name: "Karavali Everyday",
    category: "Apparel",
    location: "Hampankatta, Mangaluru, Karnataka",
    description: "Everyday apparel with a coastal Karnataka point of view.",
    image: heroImage,
    initial: "E",
    accent: "rose",
  },
];

export const products: [LocalProduct, LocalProduct, LocalProduct, LocalProduct] = [
  {
    slug: "mysuru-handloom-stole",
    name: "Mysuru handloom stole",
    price: 850,
    category: "Handwoven",
    business: businesses[0],
    image: textileImage,
    status: "Example listing",
  },
  {
    slug: "malnad-harvest-box",
    name: "Malnad harvest box",
    price: 480,
    category: "Seasonal produce",
    business: businesses[1],
    image: produceImage,
    status: "Example listing",
  },
  {
    slug: "bengaluru-bun-box",
    name: "Bengaluru bun box",
    price: 320,
    category: "Freshly baked",
    business: businesses[2],
    image: bakeryImage,
    status: "Example listing",
  },
  {
    slug: "karnataka-cotton-table-runner",
    name: "Handloom table runner",
    price: 1250,
    category: "Home & living",
    business: businesses[0],
    image: textileImage,
    status: "Example listing",
  },
];

export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function getBusiness(slug: string) {
  return businesses.find((business) => business.slug === slug);
}

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function isExampleListing(listing: { id?: string; slug: string }) {
  return !listing.id || listing.slug.endsWith("-demo");
}

export function filterBusinesses(
  businessList: readonly Business[],
  productList: readonly LocalProduct[],
  options: { query: string; category: string; location: string; sort: "A to Z" | "Z to A" },
) {
  const query = options.query.trim().toLocaleLowerCase();
  return businessList
    .filter((business) =>
      (options.category === "All businesses" || business.category === options.category)
      && (options.location === "All locations" || business.location === options.location)
      && (!query || `${business.name} ${business.category} ${business.location} ${business.description} ${productList.filter((product) => product.business.slug === business.slug).map((product) => `${product.name} ${product.category}`).join(" ")}`.toLocaleLowerCase().includes(query)),
    )
    .sort((a, b) => options.sort === "A to Z" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name));
}

export function filterEventsByDays<T extends { created_at: string }>(
  events: readonly T[],
  days: number,
  now: number,
) {
  const cutoff = now - days * 24 * 60 * 60 * 1000;
  return events.filter((event) => {
    const createdAt = new Date(event.created_at).getTime();
    return Number.isFinite(createdAt) && createdAt >= cutoff && createdAt <= now;
  });
}

export function groupProductViews<T extends { product_id: string | null }>(events: readonly T[]) {
  const counts = new Map<string, number>();
  for (const event of events) {
    if (event.product_id) counts.set(event.product_id, (counts.get(event.product_id) ?? 0) + 1);
  }
  return counts;
}
