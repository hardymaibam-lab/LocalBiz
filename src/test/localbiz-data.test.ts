import { describe, expect, it } from "vitest";
import { businesses, filterBusinesses, filterEventsByDays, formatPrice, getBusiness, getFallbackListingImage, getFallbackOfferImage, getFallbackProductImage, getProduct, groupProductViews, isExampleListing } from "@/lib/localbiz-data";
import { hasLocalBizRole } from "@/lib/localbiz-auth";
import { getKarnatakaDate, isAllowedBusinessImage, isPromotionPubliclyVisible } from "@/lib/localbiz-cloud";

describe("LocalBiz pricing", () => {
  it("formats product prices as Indian rupees", () => {
    expect(formatPrice(850)).toBe("₹850");
  });
});

describe("LocalBiz account access", () => {
  it("keeps administrator access limited to members with the admin role", () => {
    expect(hasLocalBizRole(["customer", "vendor"], "admin")).toBe(false);
    expect(hasLocalBizRole(["admin"], "admin")).toBe(true);
  });
});

describe("LocalBiz business photos", () => {
  it("accepts images up to 10 MB and rejects non-images or larger files", () => {
    expect(isAllowedBusinessImage("image/jpeg", 10 * 1024 * 1024)).toBe(true);
    expect(isAllowedBusinessImage("image/png", 10 * 1024 * 1024 + 1)).toBe(false);
    expect(isAllowedBusinessImage("text/plain", 100)).toBe(false);
  });
});

describe("LocalBiz recorded activity filters", () => {
  it("only includes activity within the selected 7-day period", () => {
    const now = Date.parse("2026-06-20T12:00:00Z");
    const events = [
      { created_at: "2026-06-20T11:00:00Z" },
      { created_at: "2026-06-13T12:00:00Z" },
      { created_at: "2026-06-12T11:59:59Z" },
      { created_at: "2026-06-21T12:00:00Z" },
      { created_at: "not-a-date" },
    ];
    expect(filterEventsByDays(events, 7, now)).toEqual(events.slice(0, 2));
  });

  it("counts views only against matching product IDs", () => {
    const counts = groupProductViews([
      { product_id: "product-a" },
      { product_id: "product-a" },
      { product_id: "product-b" },
      { product_id: null },
    ]);
    expect(counts.get("product-a")).toBe(2);
    expect(counts.get("product-b")).toBe(1);
    expect(counts.has("product-c")).toBe(false);
  });
});

describe("LocalBiz business discovery filters", () => {
  it("filters by category and location and sorts names in either direction", () => {
    const all = filterBusinesses(businesses, [], { query: "", category: "All businesses", location: "All locations", sort: "A to Z" });
    expect(all.map((business) => business.name)).toEqual([
      "Bengaluru Oven House", "Karavali Everyday", "Malnad Harvest Market", "Mysuru Loom & Craft",
    ]);
    const filtered = filterBusinesses(businesses, [], { query: "", category: "Crafts & gifts", location: "Devaraja Market, Mysuru, Karnataka", sort: "Z to A" });
    expect(filtered.map((business) => business.name)).toEqual(["Mysuru Loom & Craft"]);
  });

  it("keeps every illustrative storefront in Karnataka", () => {
    expect(businesses.map((business) => business.location)).toEqual([
      "Devaraja Market, Mysuru, Karnataka",
      "Market Road, Chikkamagaluru, Karnataka",
      "Basavanagudi, Bengaluru, Karnataka",
      "Hampankatta, Mangaluru, Karnataka",
    ]);
  });
});

describe("LocalBiz example listings", () => {
  it("marks demo records as examples even when they have saved database IDs", () => {
    expect(isExampleListing({ id: "demo-business-id", slug: "mysuru-loom-craft-demo" })).toBe(true);
    expect(isExampleListing({ slug: "preview-only" })).toBe(true);
    expect(isExampleListing({ id: "real-business-id", slug: "mysuru-loom-craft" })).toBe(false);
  });
});

describe("LocalBiz listing photo fallbacks", () => {
  it("maps the four demo storefronts to their bundled Karnataka photos", () => {
    expect(getFallbackListingImage("mysuru-loom-craft-demo", "Crafts & gifts")).toBe(businesses[0].image);
    expect(getFallbackListingImage("malnad-harvest-market-demo", "Fresh produce")).toBe(businesses[1].image);
    expect(getFallbackListingImage("bengaluru-oven-house-demo", "Food & bakery")).toBe(businesses[2].image);
    expect(getFallbackListingImage("karavali-everyday-demo", "Apparel")).toBe(businesses[3].image);
  });

  it("maps editorial business, product, and offer records to updated Images.zip assets", () => {
    expect(getFallbackListingImage("bengaluru-bun-house", "Food & bakery")).toContain("bengaluru-bun-house-indiranagar");
    expect(getFallbackListingImage("clay-kiln-studio", "Home & living")).toContain("clay-kiln-studio-malleswaram");
    expect(getFallbackListingImage("kaveri-handlooms", "Crafts & gifts")).toContain("kaveri-handlooms-jayanagar");
    expect(getFallbackListingImage("malnad-harvest-market", "Fresh produce")).toContain("malnad-harvest-market-koramangala");
    expect(getFallbackListingImage("karavali-everyday-demo", "Apparel")).toContain("karavali-everyday");

    expect(getFallbackProductImage("bun-box", "Bengaluru Bun Box (Pack of 6)", "Food & bakery", "bengaluru-bun-house", "Food & bakery")).toContain("bengaluru-bun-box");
    expect(getFallbackProductImage("pour-over", "Speckled Stoneware Pour-Over", "Pottery", "clay-kiln-studio", "Home & living")).toContain("speckled-stoneware-pour-over");
    expect(getFallbackProductImage("runner", "Toda Table Runner", "Home & living", "kaveri-handlooms", "Crafts & gifts")).toContain("toda-table-runner");
    expect(getFallbackProductImage("saree", "Deep Magenta Kanchipuram Saree", "Apparel", "kaveri-handlooms", "Crafts & gifts")).toContain("deep-magenta-pink-kanchipuram-saree");
    expect(getFallbackProductImage("harvest", "Malnad Harvest Box", "Fresh produce", "malnad-harvest-market", "Fresh produce")).toContain("harvest-produce");
    expect(getFallbackProductImage("karavali-shirt", "Karavali Breeze Cotton Shirt", "Apparel", "karavali-everyday-demo", "Apparel")).toContain("karavalli-breeze-cotton-shirt");
    expect(getFallbackProductImage("mens-kurta", "Men's Boho Cotton Kurta", "Apparel", "karavali-everyday-demo", "Apparel")).toContain("mens-boho-cotton-kurta");

    expect(getFallbackOfferImage("Morning bun offer", "Freshly baked buns", "bengaluru-bun-house", "Food & bakery")).toContain("bengaluru-bun-box");
    expect(getFallbackOfferImage("Weekend box", "Seasonal harvest produce bundle", "malnad-harvest-market", "Fresh produce")).toContain("harvest-produce");
    expect(getFallbackOfferImage("Coastal shirt promo", "Karavali Breeze Cotton Shirt", "karavali-everyday-demo", "Apparel")).toContain("karavalli-breeze-cotton-shirt");
    expect(getFallbackOfferImage("Festive kurta", "Men's Boho Cotton Kurta", "karavali-everyday-demo", "Apparel")).toContain("mens-boho-cotton-kurta");

    expect(getBusiness("clay-kiln-studio-demo")?.name).toBe("Clay & Kiln Studio");
    expect(getProduct("speckled-stoneware-pour-over-demo")?.business.name).toBe("Clay & Kiln Studio");
    expect(getProduct("mens-boho-cotton-kurta-demo")?.business.name).toBe("Karavali Everyday");
  });
});

describe("LocalBiz promotion visibility", () => {
  it("uses the Karnataka calendar date when loading current offers", () => {
    expect(getKarnatakaDate(new Date("2026-11-30T17:59:00Z"))).toBe("2026-11-30");
    expect(getKarnatakaDate(new Date("2026-11-30T18:30:00Z"))).toBe("2026-12-01");
  });

  it("only publishes active approved promotions that have not expired", () => {
    const activeApproval = { review_state: "approved", status: "active", valid_until: "2026-06-20" };
    expect(isPromotionPubliclyVisible(activeApproval, "2026-06-20")).toBe(true);
    expect(isPromotionPubliclyVisible({ ...activeApproval, review_state: "pending" }, "2026-06-20")).toBe(false);
    expect(isPromotionPubliclyVisible({ ...activeApproval, status: "paused" }, "2026-06-20")).toBe(false);
    expect(isPromotionPubliclyVisible({ ...activeApproval, valid_until: "2026-06-19" }, "2026-06-20")).toBe(false);
  });
});
