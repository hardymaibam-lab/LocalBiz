import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BadgeCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock3,
  Eye,
  FileCheck2,
  FileText,
  Heart,
  ImagePlus,
  LayoutGrid,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CustomerHeader,
  SiteFooter,
  SectionHeading,
  BusinessCard,
  ProductCard,
  CategoryPill,
  CustomerSearch,
  VendorLayout,
  AdminLayout,
  PageTitle,
  VendorMetric,
  EngagementChart,
  CategoryBars,
  VendorProductsTable,
  TimeframeControl,
  StatCard,
  Logo,
} from "@/components/localbiz/shared";
import {
  businesses,
  categories,
  products,
  formatPrice,
  getBusiness,
  getProduct,
  isExampleListing,
  filterEventsByDays,
  filterBusinesses,
  groupProductViews,
  type Business,
  type LocalProduct,
} from "@/lib/localbiz-data";
import heroImage from "@/assets/localbiz-marketplace-hero.jpg";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useLocalBizMember } from "@/lib/localbiz-auth";
import {
  createProduct,
  deleteProduct,
  getBusinessBySlug,
  getProductBySlug,
  listAdminCounts,
  listPublicOffers,
  listPublicPromotions,
  listSavedListings,
  listSavedListingDetails,
  listApprovedBusinesses,
  listPublicProducts,
  listModerationPromotions,
  listAdminMembers,
  listModerationBusinesses,
  listModerationProducts,
  listOwnedBusinesses,
  listOwnedProducts,
  listOwnedPromotions,
  reviewBusiness,
  reviewPromotion,
  reviewProduct,
  recordListingView,
  listAdminActivity,
  saveBusiness,
  savePromotion,
  submitInquiry,
  toBusiness,
  toProduct,
  updateMemberStatus,
  updateProduct,
  updatePromotion,
  uploadPrivateMedia,
  suspendProduct,
  restoreProduct,
  saveListing,
  removeSavedListing,
} from "@/lib/localbiz-cloud";
import { getPrivateMediaUrl } from "@/lib/localbiz-cloud";
import { useVendorData } from "@/lib/use-localbiz-data";
import { LocalBizImage } from "@/components/localbiz/media-image";

export function HomePage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [liveBusinesses, setLiveBusinesses] = useState<Awaited<ReturnType<typeof import("@/lib/localbiz-cloud").listApprovedBusinesses>>>([]);
  const [liveProducts, setLiveProducts] = useState<Awaited<ReturnType<typeof import("@/lib/localbiz-cloud").listPublicProducts>>>([]);
  const [offers, setOffers] = useState<Awaited<ReturnType<typeof listPublicOffers>>>([]);
  const [offersLoading, setOffersLoading] = useState(true);
  const [offersError, setOffersError] = useState(false);
  const [offersRetryKey, setOffersRetryKey] = useState(0);
  useEffect(() => {
    let active = true;
    void Promise.all([listApprovedBusinesses(), listPublicProducts()])
      .then(([businessRows, productRows]) => {
        if (!active) return;
        setLiveBusinesses(businessRows);
        setLiveProducts(productRows);
      })
      .catch(() => { if (active) { setLiveBusinesses([]); setLiveProducts([]); setLoadError(true); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    let active = true;
    setOffersLoading(true);
    setOffersError(false);
    void listPublicOffers()
      .then((offerRows) => { if (active) setOffers(offerRows); })
      .catch(() => { if (active) { setOffers([]); setOffersError(true); } })
      .finally(() => { if (active) setOffersLoading(false); });
    return () => { active = false; };
  }, [offersRetryKey]);
  const displayBusinesses = liveBusinesses;
  const displayProducts = liveProducts;
  const filtered = useMemo(
    () =>
      displayBusinesses.filter(
        (b) =>
          (!activeCategory || b.category === activeCategory) &&
          (!query ||
            `${b.name} ${b.category} ${b.description} ${b.location} ${displayProducts.filter((p) => p.business.slug === b.slug).map((p) => `${p.name} ${p.category}`).join(" ")}`
              .toLowerCase()
              .includes(query.toLowerCase())),
      ),
    [query, activeCategory, displayBusinesses, displayProducts],
  );
  return (
    <>
      <CustomerHeader active="home" />
      <main>
        <section className="relative isolate min-h-[580px] overflow-hidden bg-sidebar sm:min-h-[620px]">
          <img
            src={heroImage}
            width={1536}
            height={1024}
            alt="A local craft-shop owner preparing handmade goods"
            className="absolute inset-0 -z-20 size-full object-cover object-center"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-sidebar/95 via-sidebar/75 to-sidebar/15" />
          <div className="mx-auto grid min-h-[580px] max-w-[1280px] items-center px-5 py-16 sm:min-h-[620px] sm:px-9 sm:py-20">
            <div className="max-w-[650px] text-sidebar-accent-foreground">
              <p className="mb-4 inline-flex items-center gap-2 rounded-md border border-sidebar-border bg-sidebar/50 px-3 py-1.5 text-xs font-medium">
                <span className="size-1.5 rounded-full bg-sidebar-primary" />A little more local, a
                lot more connected
              </p>
              <h1 className="max-w-[620px] text-[42px] font-semibold leading-[1.06] sm:text-[56px]">
                Discover local businesses.{" "}
                <span className="text-sidebar-primary">Support your community.</span>
              </h1>
              <p className="mt-5 max-w-[490px] text-[15px] leading-7 text-sidebar-foreground sm:text-base">
                From fresh market mornings to handwoven finds, meet the independent businesses
                making Karnataka feel like home.
              </p>
              <div className="mt-8 max-w-[560px]">
                <CustomerSearch
                  value={query}
                  onChange={setQuery}
                  onSubmit={() =>
                    document
                      .getElementById("businesses")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" })
                  }
                />
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-sidebar-foreground">
                <MapPinIcon />
                <span>Showing independent businesses around Karnataka</span>
              </div>
            </div>
          </div>
        </section>
        <section className="border-b border-border bg-card">
          <div className="mx-auto grid max-w-[1280px] gap-0 px-5 py-5 sm:grid-cols-3 sm:px-9">
            {[
              {
                a: "Made around here",
                b: "Find shops, makers, and services near your neighbourhood.",
              },
              {
                a: "People before platforms",
                b: "Meet the independent businesses behind the things you love.",
              },
              {
                a: "Good things grow locally",
                b: "A thoughtful place to explore, connect, and shop closer to home.",
              },
            ].map((item, i) => (
              <div
                key={item.a}
                className={cn("py-3 sm:px-5", i > 0 && "sm:border-l sm:border-border")}
              >
                <p className="text-sm font-semibold">{item.a}</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.b}</p>
              </div>
            ))}
          </div>
        </section>
        <section id="categories" className="scroll-mt-20 px-5 py-14 sm:px-9 sm:py-16">
          <div className="mx-auto max-w-[1280px]">
            <SectionHeading
              eyebrow="Find your kind of local"
              title="What are you looking for?"
              text="Small shops, good food, handmade finds, and the people who make them."
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
              {categories.map((c) => (
                <CategoryPill
                  key={c.name}
                  name={c.name}
                  icon={c.icon}
                  selected={activeCategory === c.name}
                  onClick={() => {
                    setActiveCategory(activeCategory === c.name ? null : c.name);
                    document
                      .getElementById("businesses")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                />
              ))}
            </div>
          </div>
        </section>
        <section id="businesses" className="scroll-mt-20 bg-muted/55 px-5 py-14 sm:px-9 sm:py-16">
          <div className="mx-auto max-w-[1280px]">
            <SectionHeading
              eyebrow="Good people, close by"
              title="Meet your neighbours"
              text="Independent Karnataka businesses worth getting to know."
              action="Explore all businesses"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.slice(0, 3).map((b) => (
                <BusinessCard key={b.slug} business={b} />
              ))}
            </div>
            {loadError && <p role="status" className="rounded-lg border border-border bg-card px-5 py-10 text-center text-sm text-muted-foreground">Approved storefronts could not be loaded. Please try again later.</p>}
            {!loading && !loadError && liveBusinesses.length === 0 && filtered.length === 0 && <p className="rounded-lg border border-border bg-card px-5 py-10 text-center text-sm text-muted-foreground">No approved storefronts yet. Register your business to get started.</p>}
            {liveBusinesses.length > 0 && filtered.length === 0 && (
              <p className="rounded-lg border border-border bg-card px-5 py-10 text-center text-sm text-muted-foreground">
                No businesses match that search yet. Try another name or category.
              </p>
            )}
          </div>
        </section>
        <section id="offers" className="scroll-mt-20 border-y border-border bg-card px-5 py-12 sm:px-9 sm:py-14">
          <div className="mx-auto max-w-[1280px]">
            <SectionHeading eyebrow="Approved promotions" title="Current local offers" text="Offers shared by approved LocalBiz businesses." />
            {offers.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{offers.map((offer) => <Link key={offer.id} to="/business/$slug" params={{ slug: offer.business.slug }} className="group flex min-w-0 items-start gap-3 rounded-lg border border-border p-4 transition-colors hover:border-primary/40"><span className="grid size-10 shrink-0 place-items-center rounded-md bg-secondary text-primary"><Tag className="size-5" /></span><span className="min-w-0">{isExampleListing(offer.business) && <span className="mb-1 inline-block rounded bg-warning-soft px-1.5 py-0.5 text-[10px] font-medium text-warning">Example</span>}<span className="block text-sm font-semibold">{offer.title}</span><span className="mt-1 block text-xs text-muted-foreground">{offer.business.name}</span><span className="mt-2 block line-clamp-2 text-xs leading-5 text-muted-foreground">{offer.details}</span>{offer.valid_until && <span className="mt-2 block text-[11px] font-medium text-primary">Valid through {offer.valid_until}</span>}</span></Link>)}</div> : offersLoading ? <p role="status" className="border-t border-border py-8 text-center text-sm text-muted-foreground">Loading current offers…</p> : offersError ? <div className="flex flex-col items-center gap-3 border-t border-border py-8 text-center"><p role="status" className="text-sm text-muted-foreground">Current offers could not be loaded.</p><Button variant="outline" size="sm" onClick={() => setOffersRetryKey((key) => key + 1)}><RefreshCw />Try again</Button></div> : <p className="border-t border-border py-8 text-center text-sm text-muted-foreground">No current offers from approved businesses.</p>}
          </div>
        </section>
        <section className="px-5 py-14 sm:px-9 sm:py-16">
          <div className="mx-auto max-w-[1280px]">
            <SectionHeading
              eyebrow="A little local love"
              title="Made, grown, and baked here"
              text="Explore products from approved local businesses."
              action="See all finds"
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {displayProducts.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
            {!loading && !loadError && !liveProducts.length && <p className="border-t border-border py-8 text-center text-sm text-muted-foreground">No approved product listings yet.</p>}
          </div>
        </section>
        <section className="mx-5 mb-14 overflow-hidden rounded-xl bg-gradient-primary sm:mx-9 sm:mb-16">
          <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 px-6 py-8 text-primary-foreground sm:flex-row sm:items-center sm:px-10 sm:py-10">
            <div>
              <p className="text-xs font-medium text-primary-foreground/75">
                For independent businesses
              </p>
              <h2 className="mt-2 text-2xl font-semibold">
                Your corner of the community starts here.
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-primary-foreground/80">
                Give your business a place to be found, share what you make, and see what your
                neighbours love.
              </p>
            </div>
            <Button asChild variant="secondary" className="shrink-0">
              <Link to="/vendor">
                Visit business dashboard <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function MapPinIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-3.5 fill-none stroke-current stroke-[1.6]"
    >
      <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

function DetailState({ title, message }: { title: string; message: string }) {
  return <main className="grid min-h-[65vh] place-items-center px-5 py-16 text-center"><div className="max-w-md"><h1 className="text-2xl font-semibold">{title}</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">{message}</p><Button asChild className="mt-5"><Link to="/explore">Explore LocalBiz</Link></Button></div></main>;
}

function useSavedListing(userId: string | undefined, businessId: string | undefined, productId: string | undefined) {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    let active = true;
    setSaved(false);
    if (!userId || (!businessId && !productId)) return () => { active = false; };
    void listSavedListings(userId).then((rows) => {
      if (active) setSaved(rows.some((row) => businessId ? row.business_id === businessId : row.product_id === productId));
    }).catch(() => { if (active) setSaved(false); });
    return () => { active = false; };
  }, [userId, businessId, productId]);
  return [saved, setSaved] as const;
}

export function SavedListingsPage() {
  const { member, loading: memberLoading } = useLocalBizMember();
  const [savedBusinesses, setSavedBusinesses] = useState<Business[]>([]);
  const [savedProducts, setSavedProducts] = useState<LocalProduct[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    if (memberLoading) return () => { active = false; };
    if (!member) { setSavedBusinesses([]); setSavedProducts([]); setLoading(false); return () => { active = false; }; }
    setLoading(true);
    void listSavedListingDetails(member.user.id).then((saved) => {
      if (active) { setSavedBusinesses(saved.businesses); setSavedProducts(saved.products); }
    }).catch(() => { if (active) toast.error("Saved listings could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [member?.user.id, memberLoading]);
  return <><CustomerHeader active="saved" /><main className="mx-auto min-h-[68vh] max-w-[1280px] px-5 py-9 sm:px-9 sm:py-12"><PageTitle eyebrow="Your LocalBiz list" title="Saved listings" description="Businesses and products you’ve kept for later." />
    {!member && !memberLoading ? <div className="mt-8 border-y border-border py-10 text-center"><p className="font-medium">Sign in to see your saved listings.</p><Button asChild className="mt-4"><Link to="/login">Log in</Link></Button></div> : loading ? <p className="mt-8 py-12 text-center text-sm text-muted-foreground">Loading your saved listings…</p> : <div className="mt-8 space-y-10">{savedBusinesses.length > 0 && <section><SectionHeading title="Businesses" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{savedBusinesses.map((business) => <BusinessCard key={business.id} business={business} />)}</div></section>}{savedProducts.length > 0 && <section><SectionHeading title="Products" /><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{savedProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div></section>}{!savedBusinesses.length && !savedProducts.length && <div className="border-y border-border py-10 text-center"><p className="font-medium">Nothing saved yet.</p><Button asChild variant="outline" className="mt-4"><Link to="/explore">Explore local businesses</Link></Button></div>}</div>}
  </main><SiteFooter /></>;
}

export function ExplorePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All businesses");
  const [location, setLocation] = useState("All locations");
  const [sort, setSort] = useState<"A to Z" | "Z to A">("A to Z");
  const [liveBusinesses, setLiveBusinesses] = useState<Awaited<ReturnType<typeof import("@/lib/localbiz-cloud").listApprovedBusinesses>>>([]);
  const [liveProducts, setLiveProducts] = useState<Awaited<ReturnType<typeof import("@/lib/localbiz-cloud").listPublicProducts>>>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    void Promise.all([import("@/lib/localbiz-cloud").then((api) => api.listApprovedBusinesses()), import("@/lib/localbiz-cloud").then((api) => api.listPublicProducts())])
      .then(([businessRows, productRows]) => {
        if (!active) return;
        setLiveBusinesses(businessRows);
        setLiveProducts(productRows);
      })
      .catch(() => { if (active) { setLiveBusinesses([]); setLiveProducts([]); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const displayBusinesses = liveBusinesses;
  const shown = useMemo(
    () => filterBusinesses(displayBusinesses, liveProducts, { query, category, location, sort }),
    [displayBusinesses, liveProducts, query, category, location, sort],
  );
  return (
    <>
      <CustomerHeader active="explore" />
      <main className="mx-auto min-h-[70vh] max-w-[1280px] px-5 py-9 sm:px-9 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <PageTitle
            eyebrow="Local places, people & good things"
            title="Explore Karnataka businesses"
            description="Find independent shops, makers, and local services around your neighbourhood."
          />
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPinIcon />
            Karnataka, India
          </span>
        </div>
        <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_185px_185px_140px]">
          <CustomerSearch value={query} onChange={setQuery} compact onSubmit={() => {}} />
          <label className="grid gap-1.5 text-xs font-medium">
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-11 rounded-md border border-input bg-card px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option>All businesses</option>
              {categories.map((c) => (
                <option key={c.name}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 text-xs font-medium">
            Location
            <select value={location} onChange={(event) => setLocation(event.target.value)} className="h-11 rounded-md border border-input bg-card px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option>All locations</option>
              {[...new Set(displayBusinesses.map((business) => business.location))].sort().map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-xs font-medium">
            Sort by
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value === "Z to A" ? "Z to A" : "A to Z")}
              className="h-11 rounded-md border border-input bg-card px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="A to Z">A to Z</option>
              <option value="Z to A">Z to A</option>
            </select>
          </label>
        </div>
        <div className="my-6 flex flex-wrap gap-2">
          {["All businesses", ...categories.map((c) => c.name)].map((label) => (
            <Button
              key={label}
              variant={category === label ? "secondary" : "outline"}
              size="sm"
              onClick={() => setCategory(label)}
            >
              {label}
            </Button>
          ))}
        </div>
        <p className="mb-4 text-xs text-muted-foreground">{loading ? "Loading approved businesses…" : `${shown.length} approved businesses`}</p>
        {loading ? <p className="py-12 text-center text-sm text-muted-foreground">Loading listings…</p> : shown.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((b) => (
              <BusinessCard key={b.slug} business={b} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card py-16 text-center">
            <Search className="mx-auto size-6 text-muted-foreground" />
            <p className="mt-3 font-medium">No approved businesses found</p>
            <p className="mt-1 text-sm text-muted-foreground">Change your filters, or check back when more businesses are approved.</p>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

export function BusinessDetailPage({ slug }: { slug: string }) {
  const [business, setBusiness] = useState<Business | undefined>(() => getBusiness(slug));
  const [ownProducts, setOwnProducts] = useState(() => products.filter((p) => p.business.slug === slug));
  const [promotions, setPromotions] = useState<Awaited<ReturnType<typeof listPublicPromotions>>>([]);
  const [loading, setLoading] = useState(true);
  const { member } = useLocalBizMember();
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useSavedListing(member?.user.id, business && isExampleListing(business) ? undefined : business?.id, undefined);
  useEffect(() => {
    let active = true;
    void getBusinessBySlug(slug).then(async (liveBusiness) => {
      if (!active) return;
      const selectedBusiness = liveBusiness ?? getBusiness(slug);
      setBusiness(selectedBusiness);
      if (!selectedBusiness) { setOwnProducts([]); setPromotions([]); setLoading(false); return; }
      if (selectedBusiness.id) {
        const [productRows, promotionRows] = await Promise.all([
          import("@/lib/localbiz-cloud").then((api) => api.getProductsForBusiness(selectedBusiness)),
          listPublicPromotions(selectedBusiness.id),
        ]);
        if (active) { setOwnProducts(productRows); setPromotions(promotionRows); }
      } else {
        setOwnProducts(products.filter((product) => product.business.slug === slug));
        setPromotions([]);
      }
      if (active) setLoading(false);
    }).catch(() => {
      if (!active) return;
      const example = getBusiness(slug);
      setBusiness(example);
      setOwnProducts(example ? products.filter((product) => product.business.slug === slug) : []);
      setLoading(false);
    });
    return () => { active = false; };
  }, [slug]);
  const businessCover = usePrivateMediaPath(business?.image);
  useEffect(() => {
    if (!business?.id || isExampleListing(business) || business.status !== "approved") return;
    void recordListingView(business.id).catch(() => undefined);
  }, [business?.id, business?.status]);
  const sendInquiry = async () => {
    if (business && isExampleListing(business)) {
      toast.info("This example storefront cannot receive enquiries.");
      return;
    }
    if (!member) {
      toast.info("Log in to send an enquiry to this business.");
      return;
    }
    if (!business?.id || !message.trim()) {
      toast.error("Write a message before sending your enquiry.");
      return;
    }
    try {
      await submitInquiry({ businessId: business.id, customerId: member.user.id, message: message.trim() });
      setMessage("");
      toast.success("Your enquiry was sent.");
    } catch {
      toast.error("Your enquiry could not be sent. Please try again.");
    }
  };
  if (loading) return <DetailState title="Loading business" message="Checking approved business details…" />;
  if (!business) return <DetailState title="Business not found" message="This business is not available. Browse approved local listings instead." />;
  const isDemoBusiness = isExampleListing(business);
  const saveBusiness = async () => {
    if (!member) { toast.info("Log in to save this business."); return; }
    if (isDemoBusiness) { toast.info("Example storefronts cannot be saved."); return; }
    if (!business.id) { toast.info("Example listings cannot be saved."); return; }
    try {
      if (saved) await removeSavedListing({ userId: member.user.id, businessId: business.id });
      else await saveListing({ userId: member.user.id, businessId: business.id });
      setSaved(!saved);
      toast.success(saved ? "Business removed from your saved list." : "Business saved to your list.");
    } catch { toast.error("Your saved list could not be updated."); }
  };
  return (
    <>
      <CustomerHeader active="explore" />
      <main className="mx-auto max-w-[1120px] px-5 py-8 sm:px-9 sm:py-12">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"
        >
          <ChevronRight className="size-3 rotate-180" />
          All businesses
        </Link>
        <div className="relative mt-5 h-[220px] overflow-hidden rounded-xl sm:h-[300px]">
          <LocalBizImage
            src={businessCover || business.image}
            alt={`${business.name} shop`}
            width={1024}
            height={1024}
            className="size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-sidebar/75 to-transparent" />
          <div className="absolute bottom-5 left-5 flex items-end gap-3 sm:bottom-7 sm:left-7">
          <span className="grid size-14 place-items-center overflow-hidden rounded-lg border border-sidebar-border bg-sidebar text-lg font-semibold text-sidebar-primary-foreground">
              {business.logo ? <BusinessLogo path={business.logo} label={business.name} /> : business.initial}
            </span>
            <div className="text-sidebar-accent-foreground">
              <p className="text-xs font-medium text-sidebar-foreground">{business.category}</p>
              <h1 className="mt-0.5 text-2xl font-semibold sm:text-3xl">{business.name}</h1>
            </div>
          </div>
          <span className="absolute right-4 top-4 rounded-md bg-card/90 px-2.5 py-1.5 text-xs font-medium text-success">
              {isDemoBusiness ? "Example storefront" : "Approved local business"}
          </span>
        </div>
        <div className="mt-7 grid gap-9 lg:grid-cols-[1fr_290px]">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <BadgeCheck className="size-4 text-success" />
              {business.location}
            </div>
            <h2 className="mt-6 text-lg font-semibold">A little about us</h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
              {business.description}
            </p>
            <div className="mt-8">
              <SectionHeading
                title="From our shelves"
                text="A few things made, grown, or gathered by this business."
              />
              <div className="grid grid-cols-2 gap-3">
                {ownProducts.map((p) => (
                  <ProductCard key={p.slug} product={p} />
                ))}
              </div>
              {ownProducts.length === 0 && <p className="py-6 text-sm text-muted-foreground">This business has not published any products yet.</p>}
            </div>
            {promotions.length > 0 && <div className="mt-8"><SectionHeading title="Current offers" text="Approved promotions from this business." /><div className="space-y-2">{promotions.map((promotion) => <div key={promotion.id} className="rounded-md border border-border p-3">{isDemoBusiness && <span className="mb-1 inline-block rounded bg-warning-soft px-1.5 py-0.5 text-[10px] font-medium text-warning">Example</span>}<p className="text-sm font-semibold">{promotion.title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{promotion.details}</p>{promotion.valid_until && <p className="mt-2 text-[11px] text-primary">Valid through {promotion.valid_until}</p>}</div>)}</div></div>}
          </div>
          <aside className="h-fit rounded-lg border border-border bg-card p-5">
            <h2 className="font-semibold">Find us nearby</h2>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPinIcon />
              {business.location}
            </p>
            {isDemoBusiness ? (
              <p className="mt-4 rounded-md border border-border bg-muted/50 p-3 text-xs leading-5 text-muted-foreground">
                Example storefront only. Enquiries, saved lists, and activity tracking are disabled.
              </p>
            ) : (
              <>
                <p className="mt-4 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
                  Contact this business to ask about products, availability, or how to find the shop.
                </p>
                <Button className="mt-4 w-full" onClick={sendInquiry}>
                  <MessageCircle />
                  Contact business
                </Button>
                <Label htmlFor="business-enquiry" className="mt-4 block">Your message</Label>
                <Textarea id="business-enquiry" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask about an item, availability, or a visit." rows={3} />
                <p className="mt-1 text-xs text-muted-foreground">You must be signed in to send and track enquiries.</p>
                <Button variant="outline" className="mt-2 w-full" onClick={() => void saveBusiness()}>
                  {saved ? <Check className="size-4" /> : <Heart className="size-4" />}
                  {saved ? "Saved to your list" : "Save this business"}
                </Button>
              </>
            )}
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function usePrivateMediaPath(path: string | null | undefined) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void getPrivateMediaUrl(path).then((value) => { if (active) setUrl(value); });
    return () => { active = false; };
  }, [path]);
  return url;
}

function BusinessLogo({ path, label }: { path: string; label: string }) {
  const url = usePrivateMediaPath(path);
  return url ? <img src={url} alt={`${label} logo`} className="size-full object-cover" /> : <span>{label.slice(0, 1)}</span>;
}

export function ProductDetailPage({ slug }: { slug: string }) {
  const [product, setProduct] = useState<LocalProduct | undefined>(() => getProduct(slug));
  const [loading, setLoading] = useState(true);
  const { member } = useLocalBizMember();
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useSavedListing(member?.user.id, undefined, product && (isExampleListing(product) || isExampleListing(product.business)) ? undefined : product?.id);
  useEffect(() => {
    let active = true;
    void getProductBySlug(slug).then((liveProduct) => {
      if (active) setProduct(liveProduct ?? getProduct(slug));
      if (active) setLoading(false);
    }).catch(() => { if (active) { setProduct(getProduct(slug)); setLoading(false); } });
    return () => { active = false; };
  }, [slug]);
  useEffect(() => {
    if (!product?.id || isExampleListing(product) || isExampleListing(product.business) || !product.business.id || product.business.status !== "approved") return;
    void recordListingView(product.business.id, product.id).catch(() => undefined);
  }, [product?.id, product?.business.id, product?.business.status]);
  const sendInquiry = async () => {
    if (product && (isExampleListing(product) || isExampleListing(product.business))) {
      toast.info("This example listing cannot receive enquiries.");
      return;
    }
    if (!member) {
      toast.info("Log in to send an enquiry to this business.");
      return;
    }
    if (!product?.business.id || !product.id || !message.trim()) {
      toast.error("Write a message before sending your enquiry.");
      return;
    }
    try {
      await submitInquiry({ businessId: product.business.id, productId: product.id, customerId: member.user.id, message: message.trim() });
      setMessage("");
      toast.success("Your enquiry was sent.");
    } catch {
      toast.error("Your enquiry could not be sent. Please try again.");
    }
  };
  if (loading) return <DetailState title="Loading product" message="Checking approved listing details…" />;
  if (!product) return <DetailState title="Product not found" message="This product is not available. Browse approved local listings instead." />;
  const isDemoProduct = isExampleListing(product) || isExampleListing(product.business);
  const saveProduct = async () => {
    if (!member) { toast.info("Log in to save this product."); return; }
    if (isDemoProduct) { toast.info("Example listings cannot be saved."); return; }
    if (!product.id) { toast.info("Example listings cannot be saved."); return; }
    try {
      if (saved) await removeSavedListing({ userId: member.user.id, productId: product.id });
      else await saveListing({ userId: member.user.id, productId: product.id });
      setSaved(!saved);
      toast.success(saved ? "Product removed from your saved list." : "Product saved to your list.");
    } catch { toast.error("Your saved list could not be updated."); }
  };
  return (
    <>
      <CustomerHeader active="explore" />
      <main className="mx-auto min-h-[68vh] max-w-[1120px] px-5 py-8 sm:px-9 sm:py-12">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"
        >
          <ChevronRight className="size-3 rotate-180" />
          Explore local finds
        </Link>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <LocalBizImage
              src={product.image}
              alt={product.name}
              width={1024}
              height={1024}
              className="aspect-square size-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center py-2">
            <p className="text-xs font-medium text-primary">{product.category} · {product.business.location}</p>
            <h1 className="mt-3 text-[32px] font-semibold leading-tight sm:text-[38px]">
              {product.name}
            </h1>
            <p className="mt-2 text-2xl font-semibold">{formatPrice(product.price)}</p>
            <span className="mt-4 w-fit rounded-md bg-success-soft px-2.5 py-1 text-xs font-medium text-success">
              {isDemoProduct ? "Example listing" : product.status}
            </span>
            <p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground">
              {isDemoProduct
                ? `Example listing. Price and details are illustrative, not an offer from a real business. ${product.description ?? ""}`
                : product.description || "Contact the business for more details, availability, or to arrange a visit."}
            </p>
            <Link
              to="/business/$slug"
              params={{ slug: product.business.slug }}
              className="mt-6 flex items-center gap-3 rounded-lg border border-border bg-card p-3 hover:border-primary/40"
            >
              <LocalBizImage
                src={product.business.image}
                alt=""
                width={64}
                height={64}
                className="size-12 rounded-md object-cover"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] text-muted-foreground">
                  From a neighbourhood business
                </span>
                <span className="mt-0.5 block truncate text-sm font-semibold">
                  {product.business.name}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {product.business.location}
                </span>
              </span>
              <ArrowRight className="size-4 text-muted-foreground" />
            </Link>
            {isDemoProduct ? (
              <p className="mt-6 rounded-md border border-border bg-muted/50 p-3 text-xs leading-5 text-muted-foreground">
                Demo example only. Enquiries, saved lists, and activity tracking are disabled.
              </p>
            ) : (
              <>
                <div className="mt-6 flex gap-3">
                  <Button onClick={sendInquiry} className="flex-1">
                    <MessageCircle />
                    Ask the business
                  </Button>
                  <Button variant="outline" size="icon" aria-label={saved ? "Remove from saved" : "Save product"} onClick={() => void saveProduct()}>
                    {saved ? <Check /> : <Heart />}
                  </Button>
                </div>
                <Label htmlFor="product-enquiry" className="mt-4 block">Your message</Label>
                <Textarea id="product-enquiry" value={message} onChange={(event) => setMessage(event.target.value)} placeholder={`Ask ${product.business.name} about ${product.name}.`} rows={3} />
              </>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export function VendorOverviewPage() {
  const { member, business, products: ownedProducts, productViews } = useVendorData();
  const [inquiryRows, setInquiryRows] = useState<{ created_at: string }[]>([]);
  const [range, setRange] = useState("7 days");
  const [analyticsEvents, setAnalyticsEvents] = useState<{ event_type: string; product_id: string | null; created_at: string }[]>([]);
  useEffect(() => {
    if (!business || !member) return;
    let active = true;
    void import("@/lib/localbiz-cloud").then((api) => api.getVendorActivity(business.id, member.user.id)).then((result) => {
      if (active) {
        setInquiryRows(result.inquiries);
        setAnalyticsEvents(result.listingEvents);
      }
    }).catch(() => undefined);
    return () => { active = false; };
  }, [business?.id, member?.user.id]);
  const rangeDays = range === "7 days" ? 7 : range === "30 days" ? 30 : 90;
  const visibleEvents = filterEventsByDays(analyticsEvents, rangeDays, Date.now());
  const visibleInquiries = filterEventsByDays(inquiryRows, rangeDays, Date.now());
  const viewCount = visibleEvents.filter((event) => event.event_type === "business_view").length;
  const productClickCount = visibleEvents.filter((event) => event.event_type === "product_view").length;
  return (
    <VendorLayout
      active="Overview"
      title={`Welcome, ${member?.displayName ?? "business owner"}`}
      description={business ? `${business.name} · ${business.status === "approved" ? "Approved storefront" : "Awaiting review"}` : "Complete your business profile to get started."}
      action={<label className="flex items-center gap-2 rounded-md border border-input bg-card px-3"><CalendarDays className="size-3.5 text-muted-foreground" /><select aria-label="Analytics date range" className="h-9 bg-transparent text-xs" value={range} onChange={(event) => setRange(event.target.value)}><option>7 days</option><option>30 days</option><option>90 days</option></select></label>}
    >
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <VendorMetric label="Business views" value={String(viewCount)} icon={Eye} />
        <VendorMetric label="Product views" value={String(productClickCount)} icon={ShoppingBag} />
        <VendorMetric label="Products" value={String(ownedProducts.length)} icon={Package} />
        <VendorMetric label="Customer enquiries" value={String(visibleInquiries.length)} icon={MessageCircle} />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <div className="panel p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">People finding your business</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {range} · activity recorded by LocalBiz
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <i className="size-2 rounded-full bg-primary" />
                Views
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <i className="size-2 rounded-full bg-chart-3" />
                Product views
              </span>
            </div>
          </div>
          <EngagementChart events={visibleEvents} range={range} onRangeChange={setRange} />
        </div>
        <div className="panel p-4 sm:p-5">
          <h2 className="text-sm font-semibold">Categories they explore</h2>
            <p className="mt-1 mb-5 text-xs text-muted-foreground">Based on real product-page views</p>
          <div className="space-y-3">{ownedProducts.map((product) => { const count = visibleEvents.filter((event) => event.product_id === product.id).length; return <p key={product.id} className="flex justify-between text-xs"><span>{product.name}</span><span className="text-muted-foreground">{count} views</span></p>; })}{!ownedProducts.length && <p className="py-6 text-center text-xs text-muted-foreground">Add approved products to see category interest.</p>}</div>
          <div className="mt-5 border-t border-border pt-4">
            <p className="text-xs font-medium">Most viewed listing</p>
            <p className="mt-1 text-xs text-muted-foreground">{ownedProducts.slice().sort((a, b) => visibleEvents.filter((event) => event.product_id === b.id).length - visibleEvents.filter((event) => event.product_id === a.id).length)[0]?.name ?? "No published products yet."}</p>
          </div>
        </div>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="panel p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Popular products</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Your business listings
              </p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/vendor/products">
                View products <ArrowRight />
              </Link>
            </Button>
          </div>
          <VendorProductsTable productList={productViews} />
        </div>
        <div className="panel p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">Recent activity</h2>
              <p className="mt-1 text-xs text-muted-foreground">Customer enquiries to your business</p>
            </div>
            <Clock3 className="size-4 text-muted-foreground" />
          </div>
          <InquiryList businessId={business?.id} />
          <Button asChild variant="outline" size="sm" className="mt-5 w-full">
            <Link to="/vendor/analytics">Open market analytics</Link>
          </Button>
        </div>
      </div>
    </VendorLayout>
  );
}

function InquiryList({ businessId }: { businessId: string | undefined }) {
  const [rows, setRows] = useState<{ id: string; message: string; status: string; created_at: string }[]>([]);
  useEffect(() => {
    if (!businessId) { setRows([]); return; }
    let active = true;
    void supabase.from("inquiries").select("id, message, status, created_at").eq("business_id", businessId).order("created_at", { ascending: false }).limit(5).then(({ data }) => {
      if (active) setRows(data ?? []);
    });
    return () => { active = false; };
  }, [businessId]);
  if (!rows.length) return <p className="mt-5 py-6 text-center text-xs text-muted-foreground">No enquiries have arrived yet.</p>;
  return <div className="mt-4 space-y-3">{rows.map((row) => <article key={row.id} className="rounded-md border border-border p-3"><p className="text-xs leading-5">{row.message}</p><p className="mt-2 text-[10px] text-muted-foreground">{row.status} · {new Date(row.created_at).toLocaleDateString()}</p></article>)}</div>;
}

export function VendorAnalyticsPage() {
  const { member, business, products: ownedProducts, productViews, promotions } = useVendorData();
  const [range, setRange] = useState("7 days");
  const [inquiryRows, setInquiryRows] = useState<{ created_at: string }[]>([]);
  const [events, setEvents] = useState<{ event_type: string; product_id: string | null; created_at: string }[]>([]);
  useEffect(() => {
    if (!business || !member) return;
    let active = true;
    void import("@/lib/localbiz-cloud").then((api) => api.getVendorActivity(business.id, member.user.id)).then((activity) => {
      if (active) { setInquiryRows(activity.inquiries); setEvents(activity.listingEvents); }
    }).catch(() => undefined);
    return () => { active = false; };
  }, [business?.id, member?.user.id]);
  const rangeDays = range === "7 days" ? 7 : range === "30 days" ? 30 : 90;
  const selectedEvents = filterEventsByDays(events, rangeDays, Date.now());
  const selectedInquiries = filterEventsByDays(inquiryRows, rangeDays, Date.now());
  return (
    <VendorLayout
      active="Analytics"
      title="Market analytics"
      description="See recorded listing activity and enquiries from signed-in visitors."
      action={<label className="flex items-center gap-2 rounded-md border border-input bg-card px-3"><CalendarDays className="size-3.5 text-muted-foreground" /><select aria-label="Analytics date range" className="h-9 bg-transparent text-xs" value={range} onChange={(event) => setRange(event.target.value)}><option>7 days</option><option>30 days</option><option>90 days</option></select></label>}
    >
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <VendorMetric label="Products" value={String(ownedProducts.length)} icon={ShoppingBag} />
        <VendorMetric label="Promotions" value={String(promotions.length)} icon={Tag} />
        <VendorMetric label="Business views" value={String(selectedEvents.filter((event) => event.event_type === "business_view").length)} icon={Eye} />
        <VendorMetric label="Customer enquiries" value={String(selectedInquiries.length)} icon={MessageCircle} />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        <div className="panel p-4 sm:p-5">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold">Views & product engagement</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {range} · real views recorded on approved listing pages
              </p>
            </div>
            <BarChart3 className="size-4 text-primary" />
          </div>
          <EngagementChart events={selectedEvents} range={range} onRangeChange={setRange} />
        </div>
        <div className="panel p-4 sm:p-5">
          <h2 className="text-sm font-semibold">Product engagement</h2>
        <p className="mt-1 mb-6 text-xs text-muted-foreground">Product page visits within the selected period</p>
        <div className="space-y-3">{ownedProducts.map((product) => <p key={product.id} className="flex justify-between text-xs"><span>{product.name}</span><span className="text-muted-foreground">{groupProductViews(selectedEvents).get(product.id) ?? 0} views</span></p>)}{!ownedProducts.length && <p className="py-6 text-center text-xs text-muted-foreground">No published products yet.</p>}</div>
        </div>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="panel p-5">
          <h2 className="text-sm font-semibold">Popular listings</h2>
          <div className="mt-4 space-y-4">
            {[...ownedProducts].sort((a, b) => (groupProductViews(selectedEvents).get(b.id) ?? 0) - (groupProductViews(selectedEvents).get(a.id) ?? 0)).map((p, i) => (
              <div key={p.slug} className="flex items-center gap-3">
                <span className="w-5 text-xs text-muted-foreground">0{i + 1}</span>
          <LocalBizImage
                  src={productViews.find((view) => view.id === p.id)?.image ?? p.image_url ?? ""}
                  width={48}
                  height={48}
                  loading="lazy"
                  className="size-10 rounded-md object-cover"
                  alt=""
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{p.name}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{p.category}</p>
                </div>
                <span className="text-xs font-semibold">{groupProductViews(selectedEvents).get(p.id) ?? 0} views</span>
              </div>
            ))}
          </div>
        </div>
        <div className="panel p-5">
          <h2 className="text-sm font-semibold">Promotion activity</h2>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">Promotion impressions, clicks, and click-through rates are not currently collected. Listing views and customer enquiries are shown in the activity panels.</p>
        </div>
      </div>
    </VendorLayout>
  );
}

type EditableProduct = {
  id?: string;
  slug: string;
  name: string;
  price: number;
  category: string;
  business: (typeof products)[number]["business"];
  image: string;
  status: string;
  description?: string;
};

export function VendorProductsPage() {
  const { business, productViews, loading, refresh } = useVendorData();
  const [items, setItems] = useState<EditableProduct[]>([]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("active");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!imageFile) { setImagePreview(null); return; }
    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);
  useEffect(() => {
    setItems(productViews);
  }, [productViews]);
  const filtered = items.filter((p) =>
    `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase()),
  );
  const showNew = () => {
    setEditing(null);
    setName("");
    setPrice("");
    setCategory("");
    setDescription("");
    setStatus("active");
    setImageFile(null);
    setOpen(true);
  };
  const showEdit = (p: EditableProduct) => {
    setEditing(p.slug);
    setName(p.name);
    setPrice(String(p.price));
    setCategory(p.category);
    setDescription(p.description ?? "");
    setStatus(p.status === "Example listing" ? "active" : p.status);
    setImageFile(null);
    setOpen(true);
  };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    const n = Number(price);
    if (!name.trim() || !category.trim() || !Number.isFinite(n) || n <= 0) {
      toast.error("Add a product name, category, and valid price.");
      return;
    }
    if (!business) {
      toast.error("Create a business profile before adding products.");
      return;
    }
    try {
      let imageUrl: string | null = null;
      const current = items.find((p) => p.slug === editing);
      if (imageFile && business.owner_id) imageUrl = await uploadPrivateMedia(imageFile, business.owner_id, business.id);
      if (editing && current?.id) {
        await updateProduct(current.id, { name: name.trim(), price: n, category: category.trim(), description: description.trim(), status, ...(imageUrl ? { image_url: imageUrl } : {}) });
        toast.success("Product details saved. The listing is awaiting approval.");
      } else {
        await createProduct({ business_id: business.id, slug: `${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${crypto.randomUUID().slice(0, 8)}`, name: name.trim(), price: n, category: category.trim(), description: description.trim(), status, image_url: imageUrl });
        toast.success("Product added. It will appear publicly after review.");
      }
      await refresh();
      setOpen(false);
    } catch {
      toast.error("Product could not be saved. Please try again.");
    }
  };
  const remove = async (slug: string) => {
    const product = items.find((item) => item.slug === slug);
    if (!product?.id) return;
    try {
      await deleteProduct(product.id);
      await refresh();
      toast.success("Product removed from your catalogue.");
    } catch {
      toast.error("Product could not be removed.");
    }
  };
  return (
    <VendorLayout
      active="Products"
      title="Your products"
      description="Keep your catalogue current so neighbours can find what you make."
      action={
        <Button onClick={showNew}>
          <Plus />
          Add product
        </Button>
      }
    >
      <div className="panel p-4 sm:p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">
              Product catalogue{" "}
              <span className="ml-1 rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
              {items.length}
              </span>
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Manage your business’s current listings.
            </p>
          </div>
          <label className="relative block w-full sm:w-[240px]">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search products"
              placeholder="Search products"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </label>
        </div>
        {loading ? <p className="py-12 text-center text-sm text-muted-foreground">Loading your listings…</p> : filtered.length ? (
          <VendorProductsTable productList={filtered} onEdit={showEdit} onRemove={remove} />
        ) : (
          <p className="py-12 text-center text-sm text-muted-foreground">
            {items.length ? "No products match this search." : "No products yet. Add your first listing."}
          </p>
        )}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit product" : "Add a product"}</DialogTitle>
            <DialogDescription>
              Add a clear name, category, and local price for your listing.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={save} className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="product-name">Product name</Label>
              <Input
                id="product-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Lotus-thread scarf"
                required
              />
            </div>
            <div className="grid gap-2"><Label htmlFor="product-description">Description</Label><Textarea id="product-description" value={description} onChange={(event) => setDescription(event.target.value)} rows={3} /></div>
            <div className="grid gap-2"><Label htmlFor="product-status">Availability</Label><select id="product-status" value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-md border border-input bg-card px-3 text-sm"><option value="active">Available</option><option value="out-of-stock">Out of stock</option><option value="made-to-order">Made to order</option><option value="draft">Draft</option></select></div>
            <div className="grid gap-2">
              <Label htmlFor="product-category">Category</Label>
              <Input
                id="product-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Handwoven"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="product-price">Price (INR)</Label>
              <Input
                id="product-price"
                type="number"
                min="1"
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="850"
                required
              />
            </div>
            <div className="grid gap-2"><Label htmlFor="product-image">Product photo</Label><Input ref={imageInput} id="product-image" type="file" accept="image/*" onChange={(event) => setImageFile(event.target.files?.[0] ?? null)} /><p className="text-xs text-muted-foreground">Private image storage · maximum 10 MB. Public image links are disabled by workspace settings.</p></div>
            {imagePreview && <img src={imagePreview} alt="Product photo preview" className="max-h-56 w-full rounded-md border border-border object-cover" />}
            <DialogFooter>
              <Button type="submit">{editing ? "Save changes" : "Add product"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </VendorLayout>
  );
}

export function VendorBusinessPage() {
  const { member, business, businessView, loading, refresh } = useVendorData();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("Crafts & gifts");
  const [contactEmail, setContactEmail] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!coverFile) { setCoverPreview(null); return; }
    const previewUrl = URL.createObjectURL(coverFile);
    setCoverPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [coverFile]);
  useEffect(() => {
    if (!logoFile) { setLogoPreview(null); return; }
    const previewUrl = URL.createObjectURL(logoFile);
    setLogoPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [logoFile]);
  useEffect(() => {
    if (!business) return;
    setName(business.name);
    setDescription(business.description);
    setLocation(business.location);
    setCategory(business.category);
    setContactEmail(business.contact_email ?? "");
    void getPrivateMediaUrl(business.cover_image_url).then((url) => setCoverUrl(url ?? ""));
  }, [business?.id]);
  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (!member) return;
    try {
      if (business) {
        let imageUrl = business.cover_image_url;
        if (coverFile) imageUrl = await uploadPrivateMedia(coverFile, member.user.id, business.id);
        let logoUrl = business.logo_url;
        if (logoFile) logoUrl = await uploadPrivateMedia(logoFile, member.user.id, business.id);
        await saveBusiness(business.id, { name: name.trim(), description: description.trim(), location: location.trim(), category, contact_email: contactEmail.trim() || null, cover_image_url: imageUrl, logo_url: logoUrl });
      } else {
        const { data: created, error } = await supabase.from("businesses").insert({ owner_id: member.user.id, slug: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${crypto.randomUUID().slice(0, 8)}`, name: name.trim(), description: description.trim(), location: location.trim(), category, contact_email: contactEmail.trim() || null, status: "pending" }).select("id").single();
        if (error) throw error;
        const [coverImage, logoImage] = await Promise.all([
          coverFile ? uploadPrivateMedia(coverFile, member.user.id, created.id) : Promise.resolve(null),
          logoFile ? uploadPrivateMedia(logoFile, member.user.id, created.id) : Promise.resolve(null),
        ]);
        if (coverImage || logoImage) {
          const { error: imageError } = await supabase.from("businesses").update({
            ...(coverImage ? { cover_image_url: coverImage } : {}),
            ...(logoImage ? { logo_url: logoImage } : {}),
          }).eq("id", created.id);
          if (imageError) throw imageError;
        }
      }
      setCoverFile(null);
      setLogoFile(null);
      await refresh();
      toast.success("Business profile saved. Administrator approval is required before it appears publicly.");
    } catch {
      toast.error("Business profile could not be saved.");
    }
  };
  const statusLabel = loading
    ? "Loading"
    : business?.status === "approved"
      ? "Approved"
      : business?.status === "rejected"
        ? "Declined"
        : business?.status === "suspended"
          ? "Suspended"
          : "Awaiting review";
  const statusBadgeClass = business?.status === "approved"
    ? "bg-success-soft text-success"
    : business?.status === "rejected"
      ? "bg-destructive/10 text-destructive"
      : "bg-warning-soft text-warning";
  return (
    <VendorLayout
      active="My business"
      title="Your business profile"
      description="Help neighbours recognise your shop and understand what makes it yours."
    >
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <form
          className="panel p-5 sm:p-6"
          onSubmit={saveProfile}
        >
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">Business details</h2>
              <p className="mt-1 text-xs text-muted-foreground">
              Information shown after administrator approval.
              </p>
            </div>
            <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium", statusBadgeClass)}>{statusLabel}</span>
          </div>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="business-name">Business name</Label>
              <Input id="business-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="business-description">About your business</Label>
              <Textarea
                id="business-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="business-category">Category</Label>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  id="business-category"
                  className="h-10 rounded-md border border-input bg-card px-3 text-sm"
                >
                  <option>Crafts & gifts</option>
                  <option>Food & bakery</option>
                  <option>Fresh produce</option>
                  <option>Apparel</option>
                  <option>Home & living</option><option>Local services</option><option>Electronics</option>
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="business-location">Location</Label>
                <Input
                  id="business-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="business-contact">Contact email</Label>
              <Input id="business-contact" type="email" value={contactEmail} onChange={(event) => setContactEmail(event.target.value)} />
            </div>
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
            <p className="text-xs text-muted-foreground">
              {business ? "Changes require review if they affect public details." : "New listings are reviewed before publishing."}
            </p>
            <Button type="submit">Save changes</Button>
          </div>
        </form>
        <div className="space-y-4">
          <div className="panel overflow-hidden">
            <div className="aspect-[1.8] bg-muted">
              <LocalBizImage
                src={coverPreview || coverUrl || (businessView?.image ?? businesses[0].image)}
                width={1024}
                height={1024}
                className="size-full object-cover"
                alt={business?.name ? `${business.name} cover` : "Example business cover"}
              />
            </div>
            <div className="p-4">
              <h2 className="text-sm font-semibold">Cover photo</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Shown at the top of your business page.
              </p>
              <Label htmlFor="business-cover" className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-md border border-input px-3 py-2 text-xs font-medium"><ImagePlus />{coverFile ? coverFile.name : "Upload private cover photo"}</Label>
              <Input id="business-cover" type="file" accept="image/*" className="sr-only" onChange={(event) => setCoverFile(event.target.files?.[0] ?? null)} />
            </div>
          </div>
          <div className="panel flex items-center gap-4 p-4">
            <span className="grid size-14 place-items-center overflow-hidden rounded-lg bg-secondary text-lg font-semibold text-primary">
              {logoPreview ? <img src={logoPreview} alt={`${name} logo preview`} className="size-full object-cover" /> : business?.logo_url ? <LocalBizImage src={business.logo_url} alt={`${name} logo`} className="size-full object-cover" /> : name.slice(0, 2).toUpperCase() || "LB"}
            </span>
            <div className="flex-1">
              <h2 className="text-sm font-semibold">Business logo</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                A clear mark helps neighbours recognise you.
              </p>
            </div>
            <Label htmlFor="business-logo" className="grid size-9 cursor-pointer place-items-center rounded-md border border-input"><ImagePlus /></Label>
            <Input id="business-logo" type="file" accept="image/*" className="sr-only" onChange={(event) => setLogoFile(event.target.files?.[0] ?? null)} />
          </div>
        </div>
      </div>
    </VendorLayout>
  );
}

export function VendorAdsPage() {
  const [open, setOpen] = useState(false);
  const { member, business, promotions, loading, refresh } = useVendorData();
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!imageFile) { setImagePreview(null); return; }
    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);
  return (
    <VendorLayout
      active="Advertisements"
      title="Advertisements"
      description="Share a timely offer with neighbours who are looking for local finds."
      action={
        <Button onClick={() => setOpen(true)}>
          <Plus />
          Create promotion
        </Button>
      }
    >
      <div className="mb-4 max-w-xl rounded-md border border-border bg-muted/50 p-4 text-xs leading-5 text-muted-foreground">Promotion impressions, clicks, and click-through rates are not collected. New and edited promotions require administrator approval before appearing to customers.</div>
      <div className="space-y-3">
        {loading ? <p className="py-12 text-center text-sm text-muted-foreground">Loading promotions…</p> : promotions.map((c) => (
          <div key={c.id} className="panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            {c.image_url && <PromotionImage path={c.image_url} title={c.title} />}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold">{c.title}</h2>
                <span className={cn("rounded-md px-2 py-1 text-[10px] font-medium", c.review_state === "approved" && c.status === "active" ? "bg-success-soft text-success" : "bg-warning-soft text-warning")}>
                  {c.review_state === "pending" ? "Awaiting review" : c.review_state === "suspended" ? "Suspended" : c.status}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">{c.valid_until ? `Valid until ${c.valid_until}` : "No expiry date set"}</p>
              <p className="mt-3 text-[11px] text-muted-foreground">Promotion click tracking is not available.</p>
            </div>
            {c.review_state === "approved" && <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                try {
                  await updatePromotion(c.id, { status: c.status === "active" ? "paused" : "active" });
                  await refresh();
                  toast.success("Promotion status saved.");
                } catch { toast.error("Promotion status could not be changed."); }
              }}
            >
              {c.status === "active" ? "Pause" : "Activate"}
            </Button>}
          </div>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a promotion</DialogTitle>
            <DialogDescription>
              Give neighbours a clear reason to visit your local business.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!title.trim() || !business || saving) return;
              setSaving(true);
              try {
                const imageUrl = imageFile && member ? await uploadPrivateMedia(imageFile, member.user.id, business.id) : null;
                await savePromotion({ business_id: business.id, title: title.trim(), details: details.trim(), status: "active", valid_until: validUntil || null, image_url: imageUrl });
                await refresh();
                setTitle(""); setDetails(""); setValidUntil(""); setImageFile(null); setOpen(false);
                toast.success("Promotion sent for administrator review.");
              } catch { toast.error("Promotion could not be saved."); }
              finally { setSaving(false); }
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="promo-title">Promotion title</Label>
              <Input
                id="promo-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="e.g. A small winter offer"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="promo-copy">Offer details</Label>
              <Textarea
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                id="promo-copy"
                placeholder="Tell neighbours what makes this offer special."
                rows={3}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="promo-valid">Valid until</Label>
              <Input id="promo-valid" type="date" value={validUntil} onChange={(event) => setValidUntil(event.target.value)} />
            </div>
            <div className="grid gap-2"><Label htmlFor="promo-image">Promotion photo</Label><Input id="promo-image" type="file" accept="image/*" onChange={(event) => setImageFile(event.target.files?.[0] ?? null)} /><p className="text-xs text-muted-foreground">Image uploads are private until the promotion is approved.</p>{imagePreview && <img src={imagePreview} alt="Promotion preview" className="max-h-56 w-full rounded-md border border-border object-cover" />}</div>
            <DialogFooter>
              <Button type="submit" disabled={saving || !business}>{saving ? "Saving…" : "Create promotion"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </VendorLayout>
  );
}

function PromotionImage({ path, title }: { path: string; title: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void getPrivateMediaUrl(path).then((value) => { if (active) setUrl(value); });
    return () => { active = false; };
  }, [path]);
  return url ? <img src={url} width={144} height={110} loading="lazy" className="h-[116px] w-full rounded-md object-cover sm:w-[145px]" alt={title} /> : null;
}

export function VendorSettingsPage() {
  return (
    <VendorLayout
      active="Settings"
      title="Workspace settings"
      description="Manage how your business appears and how you receive updates."
    >
      <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
        <div className="panel p-5 sm:p-6">
          <h2 className="text-sm font-semibold">Business visibility</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">Storefronts and product details appear publicly only after administrator review. Approved listings can be managed from the business and product pages.</p>
        </div>
        <div className="panel p-5 sm:p-6">
          <h2 className="text-sm font-semibold">Enquiries and email updates</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">Customer enquiries are available in your dashboard. Email notification preferences are not available yet.</p>
        </div>
      </div>
    </VendorLayout>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const { member } = useLocalBizMember();
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  useEffect(() => {
    if (!member) return;
    if (member.roles.includes("admin")) void navigate({ to: "/admin" });
    else if (member.roles.includes("vendor")) void navigate({ to: "/vendor" });
    else void navigate({ to: "/" });
  }, [member, navigate]);
  const login = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (authError) { setError("Email or password was not accepted. Check your details and try again."); return; }
    const { data: userData } = await supabase.auth.getUser();
    const { data: roleData } = userData.user ? await supabase.from("user_roles").select("role").eq("user_id", userData.user.id) : { data: [] };
    if (roleData?.some((role) => role.role === "admin")) void navigate({ to: "/admin" });
    else if (roleData?.some((role) => role.role === "vendor")) void navigate({ to: "/vendor" });
    else void navigate({ to: "/" });
  };
  const sendReset = async () => {
    if (!email) { setError("Enter your email address first."); return; }
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    if (resetError) setError("We could not send a reset email. Please try again.");
    else { setResetSent(true); setError(""); }
  };
  const socialLogin = async (provider: "google" | "lovable") => {
    setError("");
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) setError("That sign-in option could not be opened. Please try again.");
  };
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(380px,1fr)_minmax(500px,1fr)]">
      <section className="relative hidden overflow-hidden bg-sidebar lg:block">
        <img
          src={heroImage}
          width={1536}
          height={1024}
          className="absolute inset-0 size-full object-cover opacity-75"
          alt="A local maker preparing a shop for the day"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-sidebar/95 via-sidebar/35 to-sidebar/15" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-sidebar-accent-foreground">
          <Logo light />
          <p className="mt-7 max-w-lg text-[31px] font-semibold leading-tight">
            Good things happen when you shop a little closer to home.
          </p>
          <p className="mt-3 text-sm text-sidebar-foreground">
            Your local guide to the makers, shops, and services across Karnataka.
          </p>
        </div>
      </section>
      <main className="grid place-items-center px-5 py-10">
        <div className="w-full max-w-[400px]">
          <div className="mb-12 lg:hidden">
            <Logo />
          </div>
          <div>
            <Link to="/" className="text-xs text-muted-foreground hover:text-primary">
              ← Back to LocalBiz
            </Link>
            <h1 className="mt-7 text-[27px] font-semibold">Welcome back</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Sign in to find your favourites or manage your business.
            </p>
          </div>
          <form
            className="mt-8 grid gap-4"
            onSubmit={login}
          >
            <div className="grid gap-2">
              <Label htmlFor="login-email">Email address</Label>
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                placeholder="you@example.com"
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Password</Label>
                <button
                  type="button"
                  className="text-xs font-medium text-primary"
                  onClick={sendReset}
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="login-password"
                  type={visible ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  className="pr-16"
                />
                <button
                  type="button"
                  onClick={() => setVisible(!visible)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground"
                >
                  {visible ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <Button type="submit" className="mt-2 w-full" disabled={busy}>
              {busy ? "Signing in…" : "Log in"}
            </Button>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            {resetSent && <p role="status" className="text-sm text-success">Check your inbox for the password reset link.</p>}
          </form>
          <div className="mt-4 grid gap-3">
            <Button type="button" variant="outline" className="w-full" onClick={() => void socialLogin("google")}><svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continue with Google</Button>
            <Button type="button" variant="outline" className="w-full" onClick={() => void socialLogin("lovable")}><LovableMark />Continue with Lovable</Button>
          </div>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            New to LocalBiz?{" "}
            <Link to="/register" className="font-semibold text-primary">
              Create an account
            </Link>
          </p>
          <div className="mt-10 border-t border-border pt-5 text-center text-[11px] leading-5 text-muted-foreground">
            Sign in with the email link or one of the connected providers.
          </div>
        </div>
      </main>
    </div>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState("Customer");
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessCategory, setBusinessCategory] = useState("Crafts & gifts");
  const [location, setLocation] = useState("Bengaluru, Karnataka");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const requestedRole = role === "Business owner" ? "vendor" : "customer";
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          display_name: name.trim(),
          requested_role: requestedRole,
          ...(requestedRole === "vendor" ? { requested_business: { name: businessName.trim(), category: businessCategory, location: location.trim(), description: description.trim() } } : {}),
        },
      },
    });
    setBusy(false);
    if (signUpError) { setError("Account creation did not finish. Check your details or try signing in."); return; }
    if (!data.session) {
      setMessage("Check your email to confirm your account. Your chosen role and business profile will be saved after confirmation.");
      return;
    }
    if (requestedRole === "vendor") void navigate({ to: "/vendor" });
    else void navigate({ to: "/" });
  };
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(380px,1fr)_minmax(500px,1fr)]">
      <section className="relative hidden overflow-hidden bg-sidebar lg:block">
        <img
          src={businesses[0].image}
          width={1024}
          height={1024}
          className="absolute inset-0 size-full object-cover opacity-75"
          alt="Handwoven textiles in an independent craft studio"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-sidebar/95 via-sidebar/30 to-sidebar/10" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-sidebar-accent-foreground">
          <Logo light />
          <p className="mt-7 max-w-lg text-[31px] font-semibold leading-tight">
            A neighbourhood feels smaller when you know where to look.
          </p>
          <p className="mt-3 text-sm text-sidebar-foreground">
            Find the local businesses, makers, and favourites just around the corner.
          </p>
        </div>
      </section>
      <main className="grid place-items-center px-5 py-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <Link to="/" className="text-xs text-muted-foreground hover:text-primary">
            ← Back to LocalBiz
          </Link>
          <h1 className="mt-7 text-[27px] font-semibold">Join the neighbourhood</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Create an account to explore Karnataka or share your own business.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2 rounded-md bg-muted p-1">
            <button
              type="button"
              onClick={() => setRole("Customer")}
              className={cn(
                "rounded px-3 py-2.5 text-xs font-medium",
                role === "Customer" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
              )}
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => setRole("Business owner")}
              className={cn(
                "rounded px-3 py-2.5 text-xs font-medium",
                role === "Business owner"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground",
              )}
            >
              Business owner
            </button>
          </div>
          <form
            className="mt-5 grid gap-4"
            onSubmit={submit}
          >
            <div className="grid gap-2">
              <Label htmlFor="register-name">
                {role === "Customer" ? "Your name" : "Business owner name"}
              </Label>
              <Input id="register-name" required placeholder="Your full name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            {role === "Business owner" && (
              <div className="grid gap-2">
                <Label htmlFor="register-business">Business name</Label>
                <Input id="register-business" required placeholder="Your local business" value={businessName} onChange={(event) => setBusinessName(event.target.value)} />
                <Label htmlFor="register-category">Business category</Label>
                <select id="register-category" value={businessCategory} onChange={(event) => setBusinessCategory(event.target.value)} className="h-10 rounded-md border border-input bg-card px-3 text-sm">{categories.map((item) => <option key={item.name}>{item.name}</option>)}</select>
                <Label htmlFor="register-location">Business location</Label>
                <Input id="register-location" required value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Neighbourhood, city" />
                <Label htmlFor="register-business-description">About your business</Label>
                <Textarea id="register-business-description" value={description} onChange={(event) => setDescription(event.target.value)} rows={3} />
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="register-email">Email address</Label>
              <Input
                id="register-email"
                type="email"
                required
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="register-password">Password</Label>
              <div className="relative">
                <Input
                  id="register-password"
                  type={visible ? "text" : "password"}
                  required
                  minLength={8}
                  placeholder="At least 8 characters"
                  className="pr-16"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setVisible(!visible)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground"
                >
                  {visible ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <Button type="submit" className="mt-1 w-full" disabled={busy}>
              {busy ? "Creating account…" : `Create ${role.toLowerCase()} account`}
            </Button>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            {message && <p role="status" className="text-sm text-success">{message}</p>}
          </form>
          <p className="mt-5 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-primary">
              Log in
            </Link>
          </p>
          <p className="mt-8 border-t border-border pt-4 text-center text-[11px] leading-5 text-muted-foreground">
            Administrator access is managed separately and is not available through public
            registration.
          </p>
        </div>
      </main>
    </div>
  );
}

export function AdminOverviewPage() {
  const [counts, setCounts] = useState({ businesses: 0, products: 0, members: 0, pendingBusinesses: 0, pendingProducts: 0, pendingPromotions: 0 });
  useEffect(() => {
    let active = true;
    void listAdminCounts().then((value) => { if (active) setCounts(value); }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  return (
    <AdminLayout
      active="Overview"
      title="Community overview"
      description="Current member, business, and listing totals from LocalBiz."
    >
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="Registered businesses"
          value={String(counts.businesses)}
          icon={Store}
          footnote="All business profiles"
        />
        <StatCard
          label="Community accounts"
          value={String(counts.members)}
          icon={Users}
          footnote="Registered LocalBiz members"
        />
        <StatCard
          label="Product listings"
          value={String(counts.products)}
          icon={Package}
          footnote="All product listings"
        />
        <StatCard
          label="Pending reviews"
          value={String(counts.pendingBusinesses + counts.pendingProducts + counts.pendingPromotions)}
          icon={FileCheck2}
          footnote="Awaiting review"
        />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <div className="panel p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold">Local guide activity</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Real page views recorded across approved listings
              </p>
            </div>
          </div>
          <div className="mt-4">
            <AdminActivityChart />
          </div>
        </div>
        <div className="panel p-5">
          <h2 className="text-sm font-semibold">Needs a closer look</h2>
          <p className="mt-1 text-xs text-muted-foreground">Listings awaiting review</p>
          <div className="mt-4 space-y-3">
            {[
              {
                title: "Business verification",
                detail: `${counts.pendingBusinesses} awaiting review`,
                icon: Store,
                tag: "Review",
              },
              {
                title: "Product listings",
                detail: `${counts.pendingProducts} awaiting review`,
                icon: Package,
                tag: "Review",
              },
              { title: "Advertisements", detail: `${counts.pendingPromotions} awaiting review`, icon: Tag, tag: "Review" },
            ].map(({ title, detail, icon: Icon, tag }) => (
              <Link
                key={title}
                to="/admin/moderation"
                className="flex items-center gap-3 rounded-md border border-border p-3 hover:border-primary/40"
              >
                <span className="grid size-8 place-items-center rounded-md bg-secondary text-primary">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium">{title}</span>
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">{detail}</span>
                </span>
                <span className="text-[10px] font-medium text-primary">{tag}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4 panel p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold">Example storefronts</h2>
            <p className="mt-1 text-xs text-muted-foreground">Illustrations only · not registered LocalBiz businesses</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/admin/users">
              Manage accounts <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {businesses.slice(0, 3).map((b) => (
            <div
              key={b.slug}
              className="flex items-center gap-3 rounded-md border border-border p-3"
            >
              <img
                src={b.image}
                alt=""
                width={56}
                height={56}
                loading="lazy"
                className="size-11 rounded-md object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{b.name}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{b.category}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

function AdminActivityChart() {
  const [events, setEvents] = useState<{ event_type: string; created_at: string }[]>([]);
  useEffect(() => {
    let active = true;
    void listAdminActivity().then((activity) => {
      if (active) setEvents(activity.map((event) => ({ event_type: event.event_type, created_at: event.created_at })));
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  return <EngagementChart events={events} />;
}

export function AdminUsersPage() {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("All roles");
  const [status, setStatus] = useState("All status");
  const [rows, setRows] = useState<Awaited<ReturnType<typeof listAdminMembers>>>([]);
  useEffect(() => { let active = true; void listAdminMembers().then((data) => { if (active) setRows(data); }).catch(() => toast.error("Member list could not be loaded.")); return () => { active = false; }; }, []);
  const displayRole = (row: (typeof rows)[number]) => row.roles.includes("admin") ? "Administrator" : row.roles.includes("vendor") ? "Business owner" : "Customer";
  const found = rows.filter(
    (u) =>
      (role === "All roles" || displayRole(u) === role) &&
      (status === "All status" || u.account_status === (status === "Suspended" ? "suspended" : "active")) &&
      `${u.display_name} ${u.email}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <AdminLayout
      active="Users"
      title="User management"
      description="Review registered LocalBiz members and their account status."
    >
      <div className="panel p-4 sm:p-5">
        <div className="mb-5 flex flex-wrap gap-3">
          <label className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search people"
              placeholder="Search by name or email"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </label>
          <select
            aria-label="Filter by role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="h-10 rounded-md border border-input bg-card px-3 text-xs"
          >
            <option>All roles</option>
            <option>Customer</option>
            <option>Business owner</option>
            <option>Administrator</option>
          </select>
          <select
            aria-label="Filter by account status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 rounded-md border border-input bg-card px-3 text-xs"
          >
            <option>All status</option>
            <option>Active</option>
            <option>Suspended</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[630px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="pb-3 font-medium">Person</th>
                <th className="pb-3 font-medium">Role</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {found.map((user) => (
                <tr key={user.id} className="border-b border-border/70 last:border-0">
                  <td className="py-3">
                    <p className="font-medium">{user.display_name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{user.email}</p>
                  </td>
                  <td className="py-3 text-xs text-muted-foreground">{displayRole(user)}</td>
                  <td className="py-3">
                    <span
                      className={cn(
                        "rounded-md px-2 py-1 text-[10px] font-medium",
                        user.account_status === "active"
                          ? "bg-success-soft text-success"
                          : "bg-warning-soft text-warning",
                      )}
                    >
                      {user.account_status === "active" ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        const accountStatus = user.account_status === "active" ? "suspended" : "active";
                        try { await updateMemberStatus(user.id, accountStatus); setRows(rows.map((row) => row.id === user.id ? { ...row, account_status: accountStatus } : row)); toast.success("Member account status updated."); }
                        catch { toast.error("Member status could not be changed."); }
                      }}
                    >
                      {user.account_status === "active" ? "Suspend" : "Activate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {found.length === 0 && (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No people match those filters.
            </p>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

export function AdminModerationPage() {
  const [businessRows, setBusinessRows] = useState<Awaited<ReturnType<typeof listModerationBusinesses>>>([]);
  const [productRows, setProductRows] = useState<Awaited<ReturnType<typeof listModerationProducts>>>([]);
  const [promotionRows, setPromotionRows] = useState<Awaited<ReturnType<typeof listModerationPromotions>>>([]);
  const [loading, setLoading] = useState(true);
  const refresh = async () => {
    setLoading(true);
    try {
      const [businesses, products, promotions] = await Promise.all([listModerationBusinesses(), listModerationProducts(), listModerationPromotions()]);
      setBusinessRows(businesses);
      setProductRows(products);
      setPromotionRows(promotions);
    } catch { toast.error("Pending listings could not be loaded."); }
    finally { setLoading(false); }
  };
  useEffect(() => { void refresh(); }, []);
  const businessAction = async (id: string, status: "approved" | "rejected") => {
    try { await reviewBusiness(id, status); await refresh(); toast.success(`Business ${status}.`); }
    catch { toast.error("Business review could not be saved."); }
  };
  const productAction = async (id: string, state: "approved" | "rejected") => {
    try { await reviewProduct(id, state); await refresh(); toast.success(`Product ${state}.`); }
    catch { toast.error("Product review could not be saved."); }
  };
  const promotionAction = async (id: string, state: "approved" | "rejected" | "suspended", successMessage?: string) => {
    try { await reviewPromotion(id, state); await refresh(); toast.success(successMessage ?? `Promotion ${state}.`); }
    catch { toast.error("Promotion review could not be saved."); }
  };
  return (
    <AdminLayout
      active="Moderation"
      title="Content moderation"
      description="Approve newly submitted storefronts, products, and promotions; suspend published products or promotions when needed."
    >
      <div className="mb-4 flex flex-wrap gap-2"><span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-2 text-[11px] text-muted-foreground"><ShieldCheck className="size-3.5 text-success" />Administrators only</span></div>
      <div className="space-y-3">
        {loading && <p className="py-8 text-center text-sm text-muted-foreground">Loading submissions…</p>}
        {businessRows.map((business) => (
          <article
            key={business.id}
            className="panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
              <Store className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-medium uppercase tracking-wide text-primary">
                  Business review
                </span>
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 text-[10px]",
                    "bg-warning-soft text-warning",
                  )}
                >
                  {business.status === "pending" ? "Awaiting review" : business.status === "approved" ? "Approved" : "Suspended"}
                </span>
              </div>
              <h2 className="mt-1 text-sm font-semibold">{business.name}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{business.category} · {business.location}</p>
            </div>
            <div className="flex gap-2">{business.status === "pending" ? <><Button variant="outline" size="sm" onClick={() => void businessAction(business.id, "rejected")}>Decline</Button><Button size="sm" onClick={() => void businessAction(business.id, "approved")}><Check className="size-3.5" />Approve</Button></> : business.status === "approved" ? <Button variant="outline" size="sm" onClick={() => void reviewBusiness(business.id, "suspended").then(refresh).then(() => toast.success("Business suspended.")).catch(() => toast.error("Business could not be suspended."))}>Suspend</Button> : <Button size="sm" onClick={() => void reviewBusiness(business.id, "approved").then(refresh).then(() => toast.success("Business restored.")).catch(() => toast.error("Business could not be restored."))}>Restore</Button>}</div>
          </article>
        ))}
        {productRows.map((product) => (
          <article key={product.id} className="panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary"><Package className="size-5" /></span>
            <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><span className="text-[10px] font-medium uppercase text-primary">Product listing</span><span className="rounded bg-warning-soft px-1.5 py-0.5 text-[10px] text-warning">{product.review_state === "pending" ? "Awaiting review" : product.status === "draft" ? "Suspended" : "Approved"}</span></div><h2 className="mt-1 text-sm font-semibold">{product.name}</h2><p className="mt-1 text-xs text-muted-foreground">{product.category} · {product.business.name}</p></div>
            <div className="flex gap-2">{product.review_state === "pending" ? <><Button variant="outline" size="sm" onClick={() => void productAction(product.id, "rejected")}>Decline</Button><Button size="sm" onClick={() => void productAction(product.id, "approved")}><Check className="size-3.5" />Approve</Button></> : product.status === "draft" ? <Button size="sm" onClick={() => void restoreProduct(product.id).then(refresh).then(() => toast.success("Product restored.")).catch(() => toast.error("Product could not be restored."))}>Restore</Button> : <Button variant="outline" size="sm" onClick={() => void suspendProduct(product.id).then(refresh).then(() => toast.success("Product listing suspended.")).catch(() => toast.error("Product could not be suspended."))}>Suspend</Button>}</div>
          </article>
        ))}
        {promotionRows.map((promotion) => (
          <article key={promotion.id} className="panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary"><Tag className="size-5" /></span>
            <div className="min-w-0 flex-1"><p className="text-[10px] font-medium uppercase text-primary">Promotion</p><div className="mt-1 flex items-center gap-2"><span className="text-sm font-semibold">{promotion.title}</span><span className="rounded bg-warning-soft px-1.5 py-0.5 text-[10px] text-warning">{promotion.review_state === "pending" ? "Awaiting review" : promotion.review_state === "suspended" ? "Suspended" : "Approved"}</span></div><p className="mt-1 text-xs text-muted-foreground">{promotion.business.name} · {promotion.details || "No offer details"}</p></div>
            <div className="flex gap-2">{promotion.review_state === "pending" ? <><Button variant="outline" size="sm" onClick={() => void promotionAction(promotion.id, "rejected")}>Decline</Button><Button size="sm" onClick={() => void promotionAction(promotion.id, "approved")}><Check className="size-3.5" />Approve</Button></> : promotion.review_state === "suspended" ? <Button size="sm" onClick={() => void promotionAction(promotion.id, "approved", "Promotion restored.")}>Restore</Button> : <Button variant="outline" size="sm" onClick={() => void promotionAction(promotion.id, "suspended")}>Suspend</Button>}</div>
          </article>
        ))}
        {!loading && !businessRows.length && !productRows.length && !promotionRows.length && <p className="py-12 text-center text-sm text-muted-foreground">No pending submissions or approved listings.</p>}
      </div>
    </AdminLayout>
  );
}
