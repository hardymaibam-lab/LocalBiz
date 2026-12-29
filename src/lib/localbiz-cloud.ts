import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { getFallbackListingImage, getFallbackProductImage, type Business, type LocalProduct } from "@/lib/localbiz-data";

export type BusinessRow = Tables<"businesses">;
export type ProductRow = Tables<"products">;
export type PromotionRow = Tables<"promotions">;

export function toBusiness(row: BusinessRow): Business {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    location: row.location,
    description: row.description,
    image: row.cover_image_url?.trim() || getFallbackListingImage(row.slug, row.category, row.name),
    logo: row.logo_url,
    initial: row.name.slice(0, 1).toUpperCase(),
    accent: "plum",
    status: row.status,
  };
}

export function toProduct(row: ProductRow, business: Business): LocalProduct {
  return {
    id: row.id,
    businessId: row.business_id,
    slug: row.slug,
    name: row.name,
    price: row.price,
    category: row.category,
    business,
    image:
      row.image_url?.trim() ||
      getFallbackProductImage(row.slug, row.name, row.category, business.slug, business.category, business.name),
    status: row.status,
    description: row.description,
  };
}

export function getKarnatakaDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  if (!year || !month || !day) return now.toISOString().slice(0, 10);
  return `${year}-${month}-${day}`;
}

export async function listApprovedBusinesses() {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("status", "approved")
    .order("name");
  if (error) throw error;
  return (data ?? []).map(toBusiness);
}

export async function listPublicProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("*, businesses!inner(*)")
    .eq("review_state", "approved")
    .in("status", ["active", "out-of-stock", "made-to-order"])
    .eq("businesses.status", "approved")
    .order("name");
  if (error) throw error;
  return (data ?? []).flatMap((row) => {
    const relatedBusiness = row.businesses;
    if (!relatedBusiness) return [];
    return [toProduct(row, toBusiness(relatedBusiness))];
  });
}

export async function listPublicPromotions(businessId: string) {
  const today = getKarnatakaDate();
  const { data, error } = await supabase
    .from("promotions")
    .select("*")
    .eq("business_id", businessId)
    .eq("review_state", "approved")
    .eq("status", "active")
    .or(`valid_until.is.null,valid_until.gte.${today}`)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export function isPromotionPubliclyVisible(
  promotion: Pick<PromotionRow, "review_state" | "status" | "valid_until">,
  today: string,
) {
  return promotion.review_state === "approved"
    && promotion.status === "active"
    && (promotion.valid_until === null || promotion.valid_until >= today);
}

export async function getBusinessBySlug(slug: string) {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .eq("status", "approved")
    .maybeSingle();
  if (error) throw error;
  return data ? toBusiness(data) : null;
}

export async function getProductsForBusiness(business: Business) {
  if (!business.id) return [];
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("business_id", business.id)
    .eq("review_state", "approved")
    .in("status", ["active", "out-of-stock", "made-to-order"])
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => toProduct(row, business));
}

export async function listPublicOffers() {
  const today = getKarnatakaDate();
  const { data, error } = await supabase
    .from("promotions")
    .select("*, businesses!inner(name, slug, category, location)")
    .eq("review_state", "approved")
    .eq("status", "active")
    .or(`valid_until.is.null,valid_until.gte.${today}`)
    .eq("businesses.status", "approved")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).flatMap((row) => row.businesses ? [{ ...row, business: row.businesses }] : []);
}

export async function getProductBySlug(slug: string) {
  const { data, error } = await supabase.from("products").select("*").eq("slug", slug).eq("review_state", "approved").in("status", ["active", "out-of-stock", "made-to-order"]).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const businessRow = await supabase
    .from("businesses")
    .select("*")
    .eq("id", data.business_id)
    .eq("status", "approved")
    .maybeSingle();
  if (businessRow.error) throw businessRow.error;
  if (!businessRow.data) return null;
  return toProduct(data, toBusiness(businessRow.data));
}

export async function getOwnedBusiness(ownerId: string) {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_id", ownerId)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

export async function listOwnedBusinesses(ownerId: string) {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function listOwnedProducts(businessId: string) {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function listAdminMembers() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, email, account_status")
    .order("created_at", { ascending: false });
  if (error) throw error;
  const roles = await supabase.from("user_roles").select("user_id, role");
  if (roles.error) throw roles.error;
  return (data ?? []).map((profile) => ({
    ...profile,
    roles: (roles.data ?? []).filter((role) => role.user_id === profile.id).map((role) => role.role),
  }));
}

export async function updateMemberStatus(id: string, accountStatus: "active" | "suspended") {
  const { error } = await supabase.from("profiles").update({ account_status: accountStatus }).eq("id", id);
  if (error) throw error;
}

export async function listModerationBusinesses() {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .in("status", ["pending", "approved", "suspended"])
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function reviewBusiness(id: string, status: "approved" | "rejected" | "suspended") {
  const { error } = await supabase.from("businesses").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function listOwnedPromotions(businessId: string) {
  const { data, error } = await supabase
    .from("promotions")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function listAdminCounts() {
  const [businessCount, productCount, pendingBusinessCount, pendingProductCount, pendingPromotionCount, memberCount] =
    await Promise.all([
      supabase.from("businesses").select("id", { count: "exact", head: true }),
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("businesses").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("products").select("id", { count: "exact", head: true }).eq("review_state", "pending"),
      supabase.from("promotions").select("id", { count: "exact", head: true }).eq("review_state", "pending"),
      supabase.from("profiles").select("id", { count: "exact", head: true }),
    ]);
  const result = [businessCount, productCount, pendingBusinessCount, pendingProductCount, pendingPromotionCount, memberCount];
  const failed = result.find((item) => item.error);
  if (failed?.error) throw failed.error;
  return {
    businesses: businessCount.count ?? 0,
    products: productCount.count ?? 0,
    pendingBusinesses: pendingBusinessCount.count ?? 0,
    pendingProducts: pendingProductCount.count ?? 0,
    pendingPromotions: pendingPromotionCount.count ?? 0,
    members: memberCount.count ?? 0,
  };
}

export async function listModerationProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("*, businesses!inner(*)")
    .in("review_state", ["pending", "approved"])
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).flatMap((row) => {
    const relatedBusiness = row.businesses;
    if (!relatedBusiness) return [];
    return [{ ...row, business: toBusiness(relatedBusiness) }];
  });
}

export async function reviewProduct(id: string, reviewState: "approved" | "rejected") {
  const { error } = await supabase.from("products").update({ review_state: reviewState }).eq("id", id);
  if (error) throw error;
}

export async function suspendProduct(id: string) {
  const { error } = await supabase.from("products").update({ status: "draft" }).eq("id", id);
  if (error) throw error;
}

export async function restoreProduct(id: string) {
  const { error } = await supabase.from("products").update({ status: "active", review_state: "approved" }).eq("id", id);
  if (error) throw error;
}

export async function listModerationPromotions() {
  const { data, error } = await supabase
    .from("promotions")
    .select("*, businesses!inner(*)")
    .in("review_state", ["pending", "approved", "suspended"])
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).flatMap((row) => {
    const relatedBusiness = row.businesses;
    if (!relatedBusiness) return [];
    return [{ ...row, business: toBusiness(relatedBusiness) }];
  });
}

export async function reviewPromotion(id: string, reviewState: "approved" | "rejected" | "suspended") {
  const { error } = await supabase.from("promotions").update({ review_state: reviewState }).eq("id", id);
  if (error) throw error;
}

export async function getVendorActivity(businessId: string, ownerId: string) {
  const [productsResult, promotionsResult, inquiriesResult, listingEvents] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }).eq("business_id", businessId),
    supabase.from("promotions").select("id", { count: "exact", head: true }).eq("business_id", businessId),
    supabase.from("inquiries").select("id, status, created_at", { count: "exact" }).eq("business_id", businessId),
    supabase.from("listing_events").select("event_type, product_id, created_at").eq("business_id", businessId).not("viewer_id", "is", null),
  ]);
  const failed = [productsResult, promotionsResult, inquiriesResult, listingEvents].find((item) => item.error);
  if (failed?.error) throw failed.error;
  return {
    products: productsResult.count ?? 0,
    promotions: promotionsResult.count ?? 0,
    inquiries: inquiriesResult.data ?? [],
    inquiriesCount: inquiriesResult.count ?? 0,
    listingEvents: listingEvents.data ?? [],
  };
}

export async function recordListingView(businessId: string, productId?: string) {
  const { error } = await supabase.from("listing_events").insert({
    business_id: businessId,
    product_id: productId ?? null,
    event_type: productId ? "product_view" : "business_view",
  });
  if (error) throw error;
}

export async function listAdminActivity() {
  const { data, error } = await supabase.from("listing_events").select("event_type, product_id, created_at, business_id").not("viewer_id", "is", null).order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function listSavedListings(userId: string) {
  const { data, error } = await supabase.from("saved_listings").select("business_id, product_id").eq("user_id", userId);
  if (error) throw error;
  return data ?? [];
}

export async function listSavedListingDetails(userId: string) {
  const saved = await listSavedListings(userId);
  const businessIds = saved.flatMap((row) => row.business_id ? [row.business_id] : []);
  const productIds = saved.flatMap((row) => row.product_id ? [row.product_id] : []);
  const [businessResult, productResult] = await Promise.all([
    businessIds.length ? supabase.from("businesses").select("*").in("id", businessIds).eq("status", "approved") : Promise.resolve({ data: [], error: null }),
    productIds.length ? supabase.from("products").select("*").in("id", productIds).eq("review_state", "approved").in("status", ["active", "out-of-stock", "made-to-order"]) : Promise.resolve({ data: [], error: null }),
  ]);
  if (businessResult.error) throw businessResult.error;
  if (productResult.error) throw productResult.error;
  const productBusinessIds = [...new Set((productResult.data ?? []).map((product) => product.business_id))];
  const productBusinessResult = productBusinessIds.length
    ? await supabase.from("businesses").select("*").in("id", productBusinessIds).eq("status", "approved")
    : { data: [], error: null };
  if (productBusinessResult.error) throw productBusinessResult.error;
  const businessesById = new Map((productBusinessResult.data ?? []).map((business) => [business.id, business]));
  return {
    businesses: (businessResult.data ?? []).map(toBusiness),
    products: (productResult.data ?? []).flatMap((product) => {
      const business = businessesById.get(product.business_id);
      return business ? [toProduct(product, toBusiness(business))] : [];
    }),
  };
}

export async function saveListing(input: { userId: string; businessId?: string; productId?: string }) {
  const { error } = await supabase.from("saved_listings").insert({
    user_id: input.userId,
    business_id: input.businessId ?? null,
    product_id: input.productId ?? null,
  });
  if (error) throw error;
}

export async function removeSavedListing(input: { userId: string; businessId?: string; productId?: string }) {
  let query = supabase.from("saved_listings").delete().eq("user_id", input.userId);
  query = input.businessId
    ? query.eq("business_id", input.businessId)
    : query.eq("product_id", input.productId ?? "");
  const { error } = await query;
  if (error) throw error;
}

export async function savePromotion(input: TablesInsert<"promotions">) {
  const { data, error } = await supabase.from("promotions").insert(input).select("*").single();
  if (error) throw error;
  return data;
}

export async function updatePromotion(id: string, changes: TablesUpdate<"promotions">) {
  const { data, error } = await supabase
    .from("promotions")
    .update(changes)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function saveBusiness(id: string, changes: TablesUpdate<"businesses">) {
  const { data, error } = await supabase.from("businesses").update(changes).eq("id", id).select("*").single();
  if (error) throw error;
  return data;
}

export async function createProduct(product: TablesInsert<"products">) {
  const { data, error } = await supabase.from("products").insert(product).select("*").single();
  if (error) throw error;
  return data;
}

export async function updateProduct(id: string, changes: TablesUpdate<"products">) {
  const { data, error } = await supabase.from("products").update(changes).eq("id", id).select("*").single();
  if (error) throw error;
  return data;
}

export async function deleteProduct(id: string) {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}

export async function submitInquiry(input: {
  businessId: string;
  customerId: string;
  productId?: string;
  message: string;
}) {
  const { error } = await supabase.from("inquiries").insert({
    business_id: input.businessId,
    customer_id: input.customerId,
    product_id: input.productId ?? null,
    message: input.message,
  });
  if (error) throw error;
}

export async function uploadPrivateMedia(file: File, userId: string, businessId: string) {
  if (!isAllowedBusinessImage(file.type, file.size)) throw new Error("Choose an image smaller than 10 MB.");
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
  const path = `${userId}/${businessId}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage.from("localbiz-media").upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  return path;
}

export function isAllowedBusinessImage(fileType: string, sizeBytes: number) {
  return fileType.startsWith("image/") && sizeBytes <= 10 * 1024 * 1024;
}

export async function getPrivateMediaUrl(path: string | null | undefined) {
  if (!path) return null;
  const { data, error } = await supabase.storage.from("localbiz-media").createSignedUrl(path, 3600);
  if (error) return null;
  return data.signedUrl;
}