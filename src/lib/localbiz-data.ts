import heroImage from "@/assets/Images/hero-picture.png";
import bengaluruBunHouseImage from "@/assets/Images/bengaluru-bun-house-indiranagar.jpeg";
import clayKilnStudioImage from "@/assets/Images/clay-kiln-studio-malleswaram.jpeg";
import kaveriHandloomsImage from "@/assets/Images/kaveri-handlooms-jayanagar.jpeg";
import malnadHarvestMarketImage from "@/assets/Images/malnad-harvest-market-koramangala.avif";
import bengaluruBunBoxImage from "@/assets/Images/bengaluru-bun-box.avif";
import stonewarePourOverImage from "@/assets/Images/speckled-stoneware-pour-over.avif";
import todaTableRunnerImage from "@/assets/Images/toda-table-runner.jpeg";
import kanchipuramSareeImage from "@/assets/Images/deep-magenta-pink-kanchipuram-saree.avif";
import harvestProduceImage from "@/assets/Images/harvest-produce.avif";
import karavaliEverydayImage from "@/assets/Images/karavali-everyday.webp";
import karavaliShirtImage from "@/assets/Images/karavalli-breeze-cotton-shirt.webp";
import mensBohoKurtaImage from "@/assets/Images/mens-boho-cotton-kurta.jpg";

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

export function getFallbackListingImage(slug: string, category: string, name = "") {
  const listing = `${slug} ${name} ${category}`.toLocaleLowerCase();
  if (listing.includes("bengaluru-bun-house") || listing.includes("bengaluru bun house") || listing.includes("bengaluru-oven-house")) {
    return bengaluruBunHouseImage;
  }
  if (listing.includes("clay-kiln-studio") || listing.includes("clay & kiln") || listing.includes("pottery") || listing.includes("ceramic") || listing.includes("stoneware")) {
    return clayKilnStudioImage;
  }
  if (listing.includes("kaveri-handlooms") || listing.includes("kaveri handlooms") || listing.includes("mysuru-loom-craft")) {
    return kaveriHandloomsImage;
  }
  if (listing.includes("malnad-harvest-market") || listing.includes("malnad harvest")) {
    return malnadHarvestMarketImage;
  }
  if (listing.includes("karavali-everyday") || listing.includes("karavali everyday")) return karavaliEverydayImage;
  if (listing.includes("bakery") || listing.includes("food") || /\bbuns?\b/.test(listing)) return bengaluruBunHouseImage;
  if (listing.includes("produce") || listing.includes("harvest")) return malnadHarvestMarketImage;
  if (listing.includes("handloom") || listing.includes("textile") || listing.includes("craft") || listing.includes("gift") || listing.includes("saree")) {
    return kaveriHandloomsImage;
  }
  if (listing.includes("apparel")) return karavaliEverydayImage;
  return heroImage;
}

export function getFallbackProductImage(
  slug: string,
  name: string,
  category: string,
  businessSlug: string,
  businessCategory: string,
  businessName = "",
) {
  const productText = `${slug} ${name} ${category}`.toLocaleLowerCase();
  if (productText.includes("bun box") || productText.includes("bun-box") || productText.includes("bengaluru-bun")) {
    return bengaluruBunBoxImage;
  }
  if (productText.includes("stoneware") || productText.includes("pour-over") || productText.includes("pour over") || productText.includes("ceramic")) {
    return stonewarePourOverImage;
  }
  if (productText.includes("toda") || productText.includes("table runner") || productText.includes("table-runner")) {
    return todaTableRunnerImage;
  }
  if (productText.includes("kanchipuram") || productText.includes("kanjeevaram") || productText.includes("saree") || productText.includes("stole")) {
    return kanchipuramSareeImage;
  }
  if (productText.includes("boho") || productText.includes("kurta")) {
    return mensBohoKurtaImage;
  }
  if (productText.includes("karavali breeze") || productText.includes("karavalli breeze") || productText.includes("karavali-cotton-shirt") || productText.includes("cotton shirt")) {
    return karavaliShirtImage;
  }
  if (productText.includes("harvest produce") || productText.includes("harvest box") || productText.includes("harvest-box") || productText.includes("produce box") || productText.includes("seasonal produce")) {
    return harvestProduceImage;
  }
  return getFallbackListingImage(businessSlug, businessCategory, businessName);
}

export function getFallbackOfferImage(
  title: string,
  details: string,
  businessSlug: string,
  businessCategory: string,
  businessName = "",
) {
  const text = `${title} ${details}`.toLocaleLowerCase();
  if (/\bbuns?\b/.test(text)) return bengaluruBunBoxImage;
  if (text.includes("stoneware") || text.includes("pour-over") || text.includes("pour over") || text.includes("clay") || text.includes("pottery")) {
    return stonewarePourOverImage;
  }
  if (text.includes("toda") || text.includes("table runner")) return todaTableRunnerImage;
  if (text.includes("kanchipuram") || text.includes("saree")) return kanchipuramSareeImage;
  if (text.includes("boho") || text.includes("kurta")) return mensBohoKurtaImage;
  if (text.includes("karavali breeze") || text.includes("karavalli breeze") || text.includes("cotton shirt")) return karavaliShirtImage;
  if (text.includes("harvest") || text.includes("produce")) return harvestProduceImage;
  return getFallbackListingImage(businessSlug, businessCategory, businessName);
}

export const businesses: [Business, Business, Business, Business] = [
  {
    slug: "mysuru-loom-craft",
    name: "Mysuru Loom & Craft",
    category: "Crafts & gifts",
    location: "Devaraja Market, Mysuru, Karnataka",
    description: "Small-batch handloom and craft finds inspired by Mysuru.",
    image: kaveriHandloomsImage,
    initial: "T",
    accent: "plum",
  },
  {
    slug: "malnad-harvest-market",
    name: "Malnad Harvest Market",
    category: "Fresh produce",
    location: "Market Road, Chikkamagaluru, Karnataka",
    description: "Seasonal produce and pantry staples from the Malnad region.",
    image: malnadHarvestMarketImage,
    initial: "L",
    accent: "leaf",
  },
  {
    slug: "bengaluru-oven-house",
    name: "Bengaluru Oven House",
    category: "Food & bakery",
    location: "Basavanagudi, Bengaluru, Karnataka",
    description: "Fresh bakes and coffee from a neighbourhood bakery.",
    image: bengaluruBunHouseImage,
    initial: "M",
    accent: "amber",
  },
  {
    slug: "karavali-everyday",
    name: "Karavali Everyday",
    category: "Apparel",
    location: "Hampankatta, Mangaluru, Karnataka",
    description: "Everyday apparel with a coastal Karnataka point of view.",
    image: karavaliEverydayImage,
    initial: "E",
    accent: "rose",
  },
];

export const clayKilnStudioBusiness: Business = {
  slug: "clay-kiln-studio-demo",
  name: "Clay & Kiln Studio",
  category: "Home & living",
  location: "Malleswaram, Bengaluru, Karnataka",
  description: "Small-batch wheel-thrown ceramics, stoneware pour-overs, and warm tableware crafted in Malleswaram.",
  image: clayKilnStudioImage,
  initial: "C",
  accent: "plum",
  status: "approved",
};

export const supplementalBusinesses: Business[] = [clayKilnStudioBusiness];

export const products: [LocalProduct, LocalProduct, LocalProduct, LocalProduct] = [
  {
    slug: "mysuru-handloom-stole",
    name: "Mysuru handloom stole",
    price: 850,
    category: "Handwoven",
    business: businesses[0],
    image: kanchipuramSareeImage,
    status: "Example listing",
  },
  {
    slug: "malnad-harvest-box",
    name: "Malnad harvest box",
    price: 480,
    category: "Seasonal produce",
    business: businesses[1],
    image: harvestProduceImage,
    status: "Example listing",
  },
  {
    slug: "bengaluru-bun-box",
    name: "Bengaluru bun box",
    price: 320,
    category: "Freshly baked",
    business: businesses[2],
    image: bengaluruBunBoxImage,
    status: "Example listing",
  },
  {
    slug: "karnataka-cotton-table-runner",
    name: "Toda table runner",
    price: 1250,
    category: "Home & living",
    business: businesses[0],
    image: todaTableRunnerImage,
    status: "Example listing",
  },
];

export const supplementalProducts: LocalProduct[] = [
  {
    slug: "speckled-stoneware-pour-over-demo",
    name: "Speckled Stoneware Pour-Over",
    price: 420,
    category: "Home & living",
    business: clayKilnStudioBusiness,
    image: stonewarePourOverImage,
    status: "Example listing",
    description: "Wheel-thrown ceramic coffee pour-over glazed in warm oatmeal and toasted iron oxide speckles.",
  },
  {
    slug: "mens-boho-cotton-kurta-demo",
    name: "Men's Boho Cotton Kurta",
    price: 1390,
    category: "Apparel",
    business: businesses[3],
    image: mensBohoKurtaImage,
    status: "Example listing",
    description: "Breathable cream cotton kurta accented with hand-embroidered gold spiral motifs, tailored in Mangaluru.",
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
  return [...businesses, ...supplementalBusinesses].find((business) => business.slug === slug);
}

export function getProduct(slug: string) {
  return [...products, ...supplementalProducts].find((product) => product.slug === slug);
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
