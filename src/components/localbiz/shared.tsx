import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Compass,
  Ellipsis,
  Cpu,
  Eye,
  FileText,
  Gift,
  Heart,
  House,
  LayoutGrid,
  MapPin,
  Menu,
  MessageCircle,
  Package,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  Store,
  Tag,
  TrendingUp,
  Utensils,
  Shirt,
  X,
} from "lucide-react";
import { Link, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useLocalBizMember } from "@/lib/localbiz-auth";
import { LocalBizImage } from "@/components/localbiz/media-image";
import { supabase } from "@/integrations/supabase/client";
import {
  categories,
  businesses,
  products,
  formatPrice,
  isExampleListing,
} from "@/lib/localbiz-data";

const iconMap = {
  utensils: Utensils,
  sprout: Sprout,
  gift: Gift,
  shirt: Shirt,
  house: House,
  sparkles: Sparkles,
  cpu: Cpu,
};

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="LocalBiz home"
      className={cn(
        "inline-flex items-center gap-2.5 font-bold",
        light ? "text-sidebar-accent-foreground" : "text-foreground",
      )}
    >
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-primary text-primary-foreground">
        <Store className="size-[18px]" />
      </span>
      {!compact && (
        <span className="text-[19px] tracking-tight">
          localbiz<span className="text-primary">.</span>
        </span>
      )}
    </Link>
  );
}

export function CustomerHeader({ active = "home" }: { active?: string }) {
  const [open, setOpen] = useState(false);
  const { member } = useLocalBizMember();
  const router = useRouter();
  const signOut = async () => {
    await router.options.context.queryClient.cancelQueries();
    router.options.context.queryClient.clear();
    await supabase.auth.signOut();
    await router.navigate({ to: "/", replace: true });
  };
  const nav = [
    { title: "Explore", to: "/explore", key: "explore" },
    { title: "Categories", to: "/explore", key: "categories" },
    { title: "Saved", to: "/saved", key: "saved" },
    { title: "For businesses", to: "/vendor", key: "vendor" },
  ];
  return (
    <header className="customer-header sticky top-0 z-40 border-b border-border/75 bg-background/95 backdrop-blur-lg">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-5 md:px-9">
        <Logo />
        <nav className="hidden items-center gap-9 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.key}
              to={item.to}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                active === item.key ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {item.title}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {member ? (
            <>
              {member.roles.includes("vendor") && (
                <Button asChild size="sm" variant="outline"><Link to="/vendor">Business workspace</Link></Button>
              )}
              {member.roles.includes("admin") && (
                <Button asChild size="sm" variant="outline"><Link to="/admin">Admin</Link></Button>
              )}
              <Button size="sm" variant="ghost" onClick={signOut}>Sign out</Button>
            </>
          ) : (
            <>
          <Link
            to="/login"
            className="px-3 py-2 text-sm font-medium text-foreground hover:text-primary"
          >
            Log in
          </Link>
          <Button asChild size="sm" className="h-10 px-5">
            <Link to="/register">
              Join your community <ArrowRight className="size-4" />
            </Link>
          </Button>
            </>
          )}
        </div>
        <Button
          aria-label={open ? "Close navigation" : "Open navigation"}
          title={open ? "Close navigation" : "Open navigation"}
          size="icon"
          variant="ghost"
          className="lg:hidden"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav className="grid gap-1 border-t border-border bg-background px-5 py-4 lg:hidden">
          {nav.map((item) => (
            <Link
              key={item.key}
              to={item.to}
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-3 text-sm font-medium hover:bg-muted"
            >
              {item.title}
            </Link>
          ))}
          <div className="mt-2 flex flex-wrap gap-2 border-t border-border pt-3">
            {member ? (
              <>
                {member.roles.includes("vendor") && (
                  <Button asChild variant="outline" className="flex-1" onClick={() => setOpen(false)}>
                    <Link to="/vendor">Business workspace</Link>
                  </Button>
                )}
                {member.roles.includes("admin") && (
                  <Button asChild variant="outline" className="flex-1" onClick={() => setOpen(false)}>
                    <Link to="/admin">Admin</Link>
                  </Button>
                )}
                <Button variant="outline" className="flex-1" onClick={signOut}>Sign out</Button>
              </>
            ) : (
              <>
            <Button asChild variant="outline" className="flex-1">
              <Link to="/login">Log in</Link>
            </Button>
            <Button asChild className="flex-1">
              <Link to="/register">Join your community</Link>
            </Button>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-[1280px] gap-8 px-5 py-9 sm:grid-cols-2 md:grid-cols-4 md:px-9">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
            Good things grow when we shop a little closer to home.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Discover</p>
          <div className="mt-3 grid gap-2.5 text-sm text-muted-foreground">
            <Link to="/explore" className="hover:text-primary">
              Explore businesses
            </Link>
            <Link to="/explore" className="hover:text-primary">
              Browse categories
            </Link>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold">For local businesses</p>
          <div className="mt-3 grid gap-2.5 text-sm text-muted-foreground">
            <Link to="/vendor" className="hover:text-primary">
              Business dashboard
            </Link>
            <Link to="/register" className="hover:text-primary">
              List your business
            </Link>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold">A place to start local</p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            A community-first guide to the makers, shops, and services across Karnataka.
          </p>
        </div>
      </div>
      <div className="border-t border-border px-5 py-4 text-center text-xs text-muted-foreground">
        LocalBiz · Karnataka, India · Example storefronts are labelled
      </div>
    </footer>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  action,
  to = "/explore",
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  action?: string;
  to?: string;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            {eyebrow}
          </p>
        )}
        <h2 className="text-[25px] font-semibold leading-tight sm:text-[30px]">{title}</h2>
        {text && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{text}</p>}
      </div>
      {action && (
        <Button asChild variant="outline" size="sm" className="gap-2">
          <Link to={to}>
            {action}
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      )}
    </div>
  );
}

export function BusinessCard({
  business,
  compact = false,
}: {
  business: (typeof businesses)[number];
  compact?: boolean;
}) {
  const isExample = isExampleListing(business);
  return (
    <Link
      to="/business/$slug"
      params={{ slug: business.slug }}
      className={cn(
        "group min-w-0 overflow-hidden rounded-xl border border-border bg-card transition-all hover:-translate-y-1 hover:shadow-card",
        compact && "flex",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-muted",
          compact ? "h-[126px] w-[37%] shrink-0" : "aspect-[1.55]",
        )}
      >
        <LocalBizImage
          src={business.image}
          alt={`${business.name}, ${business.category}`}
          width={1024}
          height={1024}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {isExample && (
          <span className="absolute left-3 top-3 rounded-md bg-card/95 px-2 py-1 text-[10px] font-medium">Example</span>
        )}
      </div>
      <div className="min-w-0 flex-1 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="truncate font-semibold text-foreground group-hover:text-primary">
            {business.name}
          </h3>
        </div>
        <p className="mt-1.5 text-xs font-medium text-primary">{business.category}</p>
        <p className="mt-2 line-clamp-2 text-sm leading-5 text-muted-foreground">
          {business.description}
        </p>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">{business.location}</span>
        </div>
      </div>
    </Link>
  );
}

export function ProductCard({ product }: { product: (typeof products)[number] }) {
  const isExample = isExampleListing(product) || isExampleListing(product.business);
  return (
    <Link
      to="/product/$slug"
      params={{ slug: product.slug }}
      className="group min-w-0 overflow-hidden rounded-xl border border-border bg-card transition-all hover:-translate-y-1 hover:shadow-card"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        <LocalBizImage
          src={product.image}
          alt={product.name}
          width={1024}
          height={1024}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {isExample && (
          <span className="absolute right-3 top-3 rounded-md bg-card/95 px-2 py-1 text-[10px] font-medium">Example</span>
        )}
        <span className="absolute left-3 top-3 rounded-md bg-card/95 px-2 py-1 text-[11px] font-medium text-foreground shadow-sm">
          {product.category}
        </span>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold group-hover:text-primary">{product.name}</h3>
          <span className="whitespace-nowrap text-sm font-semibold">
            {formatPrice(product.price)}
          </span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">From {product.business.name} · {product.business.location}</p>
        <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
          View details{" "}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </p>
      </div>
    </Link>
  );
}

export function CategoryPill({
  name,
  icon,
  selected = false,
  onClick,
}: {
  name: string;
  icon: (typeof categories)[number]["icon"];
  selected?: boolean;
  onClick?: () => void;
}) {
  const Icon = iconMap[icon];
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`Show ${name} businesses`}
      onClick={onClick}
      className={cn(
        "flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 text-center transition-colors hover:border-primary/45 hover:bg-secondary/40",
        selected && "border-primary/60 bg-secondary/60 text-primary",
      )}
    >
      <span className="grid size-9 place-items-center rounded-lg bg-secondary text-primary">
        <Icon className="size-[18px]" />
      </span>
      <span className="text-xs font-medium">{name}</span>
    </button>
  );
}

export function CustomerSearch({
  value,
  onChange,
  onSubmit,
  compact = false,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  compact?: boolean;
}) {
  return (
    <form
      className={cn(
        "flex w-full items-center gap-2 rounded-lg border border-input bg-card shadow-sm focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/10",
        compact ? "h-11 px-3" : "h-14 p-1.5 pl-4",
      )}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <Search className="size-[18px] shrink-0 text-muted-foreground" />
      <Input
        aria-label="Search businesses, products, or categories"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-full min-w-0 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
        placeholder="Business, product, or category"
      />
      <span className="hidden whitespace-nowrap border-l border-border pl-3 text-xs text-muted-foreground sm:inline-flex sm:items-center sm:gap-1">
        <MapPin className="size-3.5" />
        Karnataka
      </span>
      <Button
        type="submit"
        size="sm"
        aria-label="Search"
        className={cn("shrink-0", !compact && "h-11 px-4")}
      >
        {compact ? <Search className="size-4" /> : "Search"}
      </Button>
    </form>
  );
}

const vendorNav = [
  { label: "Overview", to: "/vendor", icon: LayoutGrid },
  { label: "My business", to: "/vendor/business", icon: BriefcaseBusiness },
  { label: "Products", to: "/vendor/products", icon: Package },
  { label: "Advertisements", to: "/vendor/advertisements", icon: Tag },
  { label: "Analytics", to: "/vendor/analytics", icon: BarChart3 },
  { label: "Settings", to: "/vendor/settings", icon: Settings2 },
] as const;

export function VendorLayout({
  active,
  title,
  description,
  children,
  action,
}: {
  active: string;
  title: string;
  description: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  const { member, loading } = useLocalBizMember();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Loading your workspace…</div>;
  if (!member || !member.roles.includes("vendor")) {
    return <AccessRequired title="Business workspace" description="Sign in with a business-owner account to manage a business." />;
  }
  if (member.accountStatus !== "active") {
    return <AccessRequired title="Account access paused" description="This account cannot manage business listings right now." />;
  }
  const signOut = async () => {
    await router.options.context.queryClient.cancelQueries();
    router.options.context.queryClient.clear();
    await supabase.auth.signOut();
    await router.navigate({ to: "/login", replace: true });
  };
  const sidebar = (
    <>
      <div className="flex h-[72px] items-center px-6">
        <Logo light />
      </div>
      <div className="px-4 pt-6">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/50">
          Workspace
        </p>
        <nav className="grid gap-1">
          {vendorNav.map(({ label, to, icon: Icon }) => (
            <Link
              key={label}
              to={to}
              aria-current={active === label ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                active === label
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="size-[17px]" />
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-auto mx-3 mb-4 rounded-lg border border-sidebar-border bg-sidebar-accent/40 p-3">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-sidebar-primary/20 text-xs font-semibold text-sidebar-accent-foreground">
            {member.displayName.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-sidebar-accent-foreground">
              {member.displayName}
            </p>
            <p className="mt-0.5 text-[10px] text-sidebar-foreground/65">Business owner</p>
          </div>
          <ChevronDown className="ml-auto size-3.5 text-sidebar-foreground/65" />
        </div>
      </div>
    </>
  );
  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[244px] flex-col bg-sidebar lg:flex">
        {sidebar}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-foreground/35"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[270px] flex-col bg-sidebar shadow-elevated">
            {sidebar}
          </aside>
        </div>
      )}
      <div className="min-h-screen lg:pl-[244px]">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open navigation"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu />
            </Button>
            <span className="text-xs text-muted-foreground sm:hidden">
              LocalBiz / <span className="text-foreground">{title}</span>
            </span>
            <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
              <span>Workspace</span>
              <ChevronRight className="size-3" />
              <span className="font-medium text-foreground">{active}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="icon" aria-label="Workspace settings and help" title="Workspace settings and help">
              <Link to="/vendor/settings">
                <CircleHelp className="size-[18px]" />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="icon"
              aria-label="Recent activity"
              title="Recent activity"
            >
              <Link to="/vendor">
                <Bell className="size-[18px]" />
              </Link>
            </Button>
            <span className="ml-1 grid size-8 place-items-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground">
              {member.displayName.slice(0, 2).toUpperCase()}
            </span>
            <span className="hidden text-xs font-medium sm:block">{member.displayName}</span>
            <Button variant="ghost" size="sm" onClick={signOut}>Sign out</Button>
          </div>
        </header>
        <main className="mx-auto max-w-[1480px] px-4 py-6 sm:px-8 sm:py-8">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-xs font-medium text-muted-foreground">LocalBiz workspace</p>
              <h1 className="text-[25px] font-semibold sm:text-[29px]">{title}</h1>
              <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p>
            </div>
            {action}
          </div>
          {children}
          <p className="mt-9 border-t border-border pt-4 text-xs text-muted-foreground">
            Your activity appears here as you add listings, promotions, and receive enquiries.
          </p>
        </main>
      </div>
    </div>
  );
}

const adminNav = [
  { label: "Overview", to: "/admin", icon: LayoutGrid },
  { label: "Businesses", to: "/explore", icon: Store },
  { label: "Users", to: "/admin/users", icon: BriefcaseBusiness },
  { label: "Moderation", to: "/admin/moderation", icon: ShieldCheck },
];

export function AdminLayout({
  active,
  title,
  description,
  children,
}: {
  active: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  const { member, loading } = useLocalBizMember();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Loading your workspace…</div>;
  if (!member || !member.roles.includes("admin")) {
    return <AccessRequired title="Administrator access" description="Sign in with an administrator account to review LocalBiz members and listings." />;
  }
  const signOut = async () => {
    await router.options.context.queryClient.cancelQueries();
    router.options.context.queryClient.clear();
    await supabase.auth.signOut();
    await router.navigate({ to: "/login", replace: true });
  };
  const nav = (
    <>
      <div className="flex h-[72px] items-center px-6">
        <Logo light />
      </div>
      <div className="mx-5 mt-4 mb-6 border-t border-sidebar-border" />
      <div className="px-4">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/50">
          Administration
        </p>
        <nav className="grid gap-1">
          {adminNav.map(({ label, to, icon: Icon }) => (
            <Link
              key={label}
              to={to}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium",
                active === label
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="size-[17px]" />
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-auto p-5">
        <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/40 p-3 text-xs text-sidebar-foreground">
          <ShieldCheck className="mb-2 size-4 text-sidebar-primary" />
          <p className="font-medium text-sidebar-accent-foreground">Protected workspace</p>
          <p className="mt-1 text-[11px] leading-4 text-sidebar-foreground/65">
            Administrator access · Live records
          </p>
        </div>
      </div>
    </>
  );
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[230px] flex-col bg-sidebar lg:flex">
        {nav}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-foreground/35"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[260px] flex-col bg-sidebar shadow-elevated">
            {nav}
          </aside>
        </div>
      )}
      <div className="lg:pl-[230px]">
        <header className="flex h-[68px] items-center justify-between border-b border-border bg-card px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open navigation"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu />
            </Button>
            <span className="text-xs text-muted-foreground">
              LocalBiz / <strong className="font-medium text-foreground">{active}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2"><Button variant="ghost" size="sm" onClick={signOut}>Sign out</Button><span className="inline-flex items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-1.5 text-xs font-medium">
            <span className="size-1.5 rounded-full bg-primary" />
            Admin
          </span></div>
        </header>
        <main className="mx-auto max-w-[1460px] px-4 py-7 sm:px-8">
          <div className="mb-7">
            <p className="mb-1 text-xs text-muted-foreground">Administration / {active}</p>
            <h1 className="text-[26px] font-semibold">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
          </div>
          {children}
          <p className="mt-9 border-t border-border pt-4 text-xs text-muted-foreground">
            Live member, business, and listing records
          </p>
        </main>
      </div>
    </div>
  );
}

function AccessRequired({ title, description }: { title: string; description: string }) {
  return (
    <main className="grid min-h-screen place-items-center px-5 py-12">
      <div className="max-w-md text-center">
        <Logo />
        <h1 className="mt-8 text-2xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        <Button asChild className="mt-6"><Link to="/login">Log in to continue</Link></Button>
      </div>
    </main>
  );
}

export function PageTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-[780px]">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.13em] text-primary">
        {eyebrow}
      </p>
      <h1 className="text-[30px] font-semibold leading-[1.15] sm:text-[36px]">{title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );
}

export function VendorMetric({
  label,
  value,
  change,
  icon: Icon,
  direction = "up",
}: {
  label: string;
  value: string;
  change?: string;
  icon: typeof Eye;
  direction?: "up" | "down";
}) {
  return (
    <div className="panel p-4 sm:p-5">
      <div className="flex items-start justify-between">
        <p className="text-xs leading-5 text-muted-foreground sm:text-sm">{label}</p>
        <span className="grid size-8 place-items-center rounded-lg bg-secondary text-primary">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-[25px] font-semibold">{value}</p>
      {change ? (
        <p className={cn("mt-1 flex items-center gap-1 text-[11px] font-medium", direction === "up" ? "text-success" : "text-warning")}>
          {direction === "up" ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
          {change}<span className="font-normal text-muted-foreground">vs previous period</span>
        </p>
      ) : <p className="mt-1 text-[11px] text-muted-foreground">Recorded to date</p>}
    </div>
  );
}

export function EngagementChart({
  small = false,
  events = [],
  range: rangeProp,
  onRangeChange,
}: {
  small?: boolean;
  events?: { event_type: string; created_at: string }[];
  range?: string;
  onRangeChange?: (range: string) => void;
}) {
  const [internalPeriod, setInternalPeriod] = useState("7 days");
  const period = rangeProp ?? internalPeriod;
  const data = useMemo(() => {
    const days = period === "7 days" ? 7 : period === "30 days" ? 30 : 90;
    const buckets = days === 7 ? 7 : days === 30 ? 5 : 3;
    const step = days === 7 ? 1 : days === 30 ? 6 : 30;
    const end = new Date();
    end.setUTCHours(23, 59, 59, 999);
    return Array.from({ length: buckets }, (_, index) => {
      const bucketEnd = new Date(end);
      bucketEnd.setUTCDate(end.getUTCDate() - (buckets - 1 - index) * step);
      const bucketStart = new Date(bucketEnd);
      bucketStart.setUTCDate(bucketEnd.getUTCDate() - step + 1);
      const inBucket = events.filter((event) => {
        const eventDate = new Date(event.created_at);
        return eventDate >= bucketStart && eventDate <= bucketEnd;
      });
      return {
        day: days === 7
          ? new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" }).format(bucketEnd)
          : days === 30 ? `Week ${index + 1}` : `Month ${index + 1}`,
        views: inBucket.filter((event) => event.event_type === "business_view").length,
        clicks: inBucket.filter((event) => event.event_type === "product_view").length,
      };
    });
  }, [events, period]);
  const width = 600,
    height = small ? 150 : 220,
    max = Math.max(1, ...data.map((item) => Math.max(item.views, item.clicks))) * 1.15;
  const x = (index: number) =>
    36 + index * ((width - 68) / Math.max(data.length - 1, 1));
  const y = (value: number) => height - 22 - (value / max) * (height - 48);
  const line = (key: "views" | "clicks") =>
    data.map((item, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${y(item[key])}`).join(" ");
  return (
    <div>
      {rangeProp === undefined && <div className="mb-3 flex gap-1" role="group" aria-label="Chart date range">
        {["7 days", "30 days", "90 days"].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={period === value}
            onClick={() => {
              setInternalPeriod(value);
              onRangeChange?.(value);
            }}
            className={cn(
              "rounded px-2.5 py-1 text-[11px] font-medium transition-colors",
              period === value ? "bg-secondary text-primary" : "text-muted-foreground hover:bg-muted",
            )}
          >
            {value}
          </button>
        ))}
      </div>}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        role="img"
        aria-label={`${period} business views and product views`}
      >
        <g stroke="var(--color-border)" strokeDasharray="4 5">
          {[0, 1, 2, 3].map((i) => (
            <line
              key={i}
              x1="36"
              x2={width - 14}
              y1={22 + i * ((height - 52) / 3)}
              y2={22 + i * ((height - 52) / 3)}
            />
          ))}
        </g>
        {data.some((point) => point.views || point.clicks) ? <>
          <path d={`${line("views")} L ${x(data.length - 1)} ${height - 22} L ${x(0)} ${height - 22} Z`} fill="var(--color-primary)" opacity="0.07" />
          <path d={line("views")} fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d={line("clicks")} fill="none" stroke="var(--color-chart-3)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          {data.map((point, index) => <text key={`${point.day}-${index}`} x={x(index)} y={height - 3} textAnchor="middle" fontSize="11" fill="var(--color-muted-foreground)">{point.day}</text>)}
        </> : <text x={width / 2} y={height / 2} textAnchor="middle" fontSize="13" fill="var(--color-muted-foreground)">No activity recorded for this period</text>}
      </svg>
    </div>
  );
}

export function CategoryBars() {
  return (
    <p className="py-6 text-center text-xs text-muted-foreground">Category analytics will appear when listings receive activity.</p>
  );
}

export function VendorProductsTable({
  productList = products,
  onEdit,
  onRemove,
}: {
  productList?: readonly import("@/lib/localbiz-data").LocalProduct[];
  onEdit?: (product: import("@/lib/localbiz-data").LocalProduct) => void;
  onRemove?: (slug: string) => void;
}) {
  const [menu, setMenu] = useState<string | null>(null);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground">
            <th className="pb-3 font-medium">Product</th>
            <th className="pb-3 font-medium">Category</th>
            <th className="pb-3 font-medium">Price</th>
            <th className="pb-3 font-medium">Availability</th>
            <th className="pb-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {productList.map((product) => (
            <tr key={product.slug} className="border-b border-border/70 last:border-0">
              <td className="py-3">
                <div className="flex items-center gap-3">
                    <LocalBizImage
                    src={product.image}
                    width={48}
                    height={48}
                    loading="lazy"
                    className="size-10 rounded-md object-cover"
                    alt=""
                  />
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{product.business.name}</p>
                  </div>
                </div>
              </td>
              <td className="py-3 text-muted-foreground">{product.category}</td>
              <td className="py-3 font-medium">{formatPrice(product.price)}</td>
              <td className="py-3">
                <span className="inline-flex rounded-md bg-success-soft px-2 py-1 text-[11px] font-medium text-success">
                  {product.status}
                </span>
              </td>
              <td className="py-3 text-right">
                <div className="relative inline-flex">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Actions for ${product.name}`}
                    onClick={() => setMenu(menu === product.slug ? null : product.slug)}
                  >
                    <Ellipsis />
                  </Button>
                  {menu === product.slug && (
                    <div className="absolute right-0 top-9 z-10 w-32 rounded-md border border-border bg-card p-1 shadow-card">
                      <button
                        className="w-full rounded px-2 py-2 text-left text-xs hover:bg-muted"
                        onClick={() => {
                          onEdit?.(product);
                          setMenu(null);
                        }}
                      >
                        Edit product
                      </button>
                      <button
                        className="w-full rounded px-2 py-2 text-left text-xs text-destructive hover:bg-muted"
                        onClick={() => {
                          onRemove?.(product.slug);
                          setMenu(null);
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TimeframeControl() {
  const [period, setPeriod] = useState("7 days");
  return (
    <label className="flex items-center gap-2 rounded-md border border-input bg-card px-3">
      <CalendarDays className="size-3.5 text-muted-foreground" />
      <select
        value={period}
        onChange={(event) => setPeriod(event.target.value)}
        aria-label="Analytics date range"
        className="h-9 bg-transparent text-xs text-foreground outline-none"
      >
        <option>7 days</option>
        <option>30 days</option>
        <option>90 days</option>
      </select>
    </label>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  footnote,
}: {
  label: string;
  value: string;
  icon: typeof Eye;
  footnote: string;
}) {
  return (
    <div className="panel p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{label}</p>
        <Icon className="size-4 text-primary" />
      </div>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">{footnote}</p>
    </div>
  );
}
