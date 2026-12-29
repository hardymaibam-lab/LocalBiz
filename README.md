# LocalBiz

**Local Business Promotion and Market Analytics Portal** — a Karnataka-focused full-stack web application for discovering independent businesses, products, and local offers, paired with owner analytics/listing management and admin moderation workflows.

---

## 1. Project Overview

LocalBiz connects neighbourhood customers with independent shops, makers, and service providers across Karnataka while giving business owners a dedicated workspace to manage storefronts, publish products and promotions, and review engagement activity.

### Warm Editorial Design System

Styling is defined with Tailwind CSS v4 tokens (OKLCH equivalents) in [`src/styles.css`](src/styles.css) and font links in [`src/routes/__root.tsx`](src/routes/__root.tsx):

| Token / Role | Value | Usage |
| --- | --- | --- |
| Canvas (`--linen`) | `#F7F4EE` | Primary page background |
| Alternating surface (`--linen-alt`) | `#EFEAE0` | Value strip, offers ledger, footer |
| Surface (`--card`) | `#FFFFFF` | Cards, search bar, dialogs |
| Hairline border (`--rule`) | `#E3DDD2` | Section dividers and card borders |
| Primary ink (`--ink`) | `#1C1917` | Body text, headings, active filter pills |
| Muted text (`--muted-foreground`) | `#57534E` | Secondary descriptions and metadata |
| Primary accent (`--terracotta`) | `#9A3412` | Search submit, links, brand dot, arrow |
| Secondary accent (`--botanical`) | `#2F4F3E` | Bottom CTA banner, category/produce badges |
| Display font (`--font-display`) | **Fraunces** | Display headlines, section & card headings |
| UI / body font (`--font-sans`) | **Plus Jakarta Sans** | Navigation, body copy, forms, controls |
| Price numerals | `tabular-nums` | Aligned Indian rupee (`₹`) pricing |

Brand mark and favicon use a custom vector storefront SVG ([`public/favicon.svg`](public/favicon.svg) and `LogoMark` in [`src/components/localbiz/shared.tsx`](src/components/localbiz/shared.tsx)) combining botanical green (`#1B3B2B`) and terracotta (`#9E3B14`).

---

## 2. Key Features

### Public Marketplace & Discovery
- **Editorial Homepage (`/`)**: High-contrast solid white search bar with keyword input and dynamic Karnataka area selector derived from approved businesses; 3-column value strip; horizontal scrollable category filter rail (`All` + 7 categories); responsive **Meet your neighbours** business grid; ticket-style **Current local offers** ledger (loaded independently with error retry and Karnataka `Asia/Kolkata` date-based expiry); balanced 4-column **Made, grown, and baked here** product grid with `"Show all N items →"` toggle when more than 4 items match; solid `#2F4F3E` business CTA banner.
- **Directory & Filtering (`/explore`)**: Search by business name, category, location, description, or product; filter by category and location; sort A–Z or Z–A.
- **Business Detail Pages (`/business/$slug`)**: Storefront cover/logo (via signed private-media URLs when uploaded), description, published products, active approved promotions, customer enquiry form, and save/unsave toggle.
- **Product Detail Pages (`/product/$slug`)**: Product imagery, `₹` price, status badge, seller link, customer enquiry form, and save/unsave toggle.
- **Saved Listings (`/saved`)**: Publicly routable page that displays a sign-in prompt when signed out and persisted saved businesses and products when signed in, enforced by Supabase RLS.

### Authentication & Role-Based Access
- **Email/Password Auth (`/login`, `/register`, `/reset-password`)**: Backed by Supabase Auth (`supabase.auth`). Password reset uses `${window.location.origin}/reset-password` and reads recovery fragments.
- **Roles (`customer`, `vendor`, `admin`)**: Loaded from `profiles` and `user_roles` in [`src/lib/localbiz-auth.ts`](src/lib/localbiz-auth.ts). Suspended accounts are blocked from managing vendor listings.

### Business Owner (Vendor) Workspace
- **Overview (`/vendor`)**: Key activity metrics, engagement chart, and quick links.
- **My Business (`/vendor/business`)**: Edit storefront profile, location, category, description, contact email, and upload cover/logo images (images up to 10 MB) to the private `localbiz-media` bucket.
- **Products (`/vendor/products`)**: Create, edit (via Radix `Dialog` modal), and remove products with image uploads and review/availability states.
- **Advertisements (`/vendor/advertisements`)**: Create and edit promotions (via Radix `Dialog` modal) with optional expiry dates and image previews.
- **Analytics (`/vendor/analytics`)**: Recorded business and product view counts with 7/30/90-day date-range SVG engagement chart (`EngagementChart`) and enquiry summaries.
- **Settings (`/vendor/settings`)**: Workspace account details and preferences.

### Administrator Workspace
- **Overview (`/admin`)**: Live counts of businesses, products, pending moderation queues, members, and recorded listing activity.
- **Users (`/admin/users`)**: View member profiles/roles and toggle `active` / `suspended` account status.
- **Moderation (`/admin/moderation`)**: Approve, reject, suspend, or restore businesses, products, and promotions.

---

## 3. Tech Stack

| Layer | Technology |
| --- | --- |
| Framework & Routing | React `19.2`, TypeScript `5.8`, [TanStack Start](https://tanstack.com/start) `1.168.60`, TanStack Router `1.170.41`, TanStack Query `5.101.1` |
| Bundler & SSR Runtime | Vite `8.1.5`, Nitro `3.0.260603-beta` (`nitro/vite`), `vite-tsconfig-paths` `6.0.2` |
| Styling & UI | Tailwind CSS `4.2.1` (`@tailwindcss/vite`), `tw-animate-css`, Radix UI primitives, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react` `0.575`, `sonner` `2.0.7` |
| Forms & Validation | `react-hook-form` `7.71.2`, `@hookform/resolvers` `5.2.2`, `zod` `3.25.76` |
| Data Visualization | Custom SVG `EngagementChart` (plus `recharts` `2.15.4` installed via UI components) |
| Backend, Auth & Storage | Supabase (`@supabase/supabase-js` `2.119.0`) — Postgres with RLS, Supabase Auth, private Storage bucket `localbiz-media` |
| Testing & Code Quality | Vitest `4.1.10`, `@testing-library/react` `16`, `@testing-library/jest-dom` `6.6`, `jsdom` `20`, ESLint `9.32`, Prettier `3.7` |
| Deployment | Vercel (Nitro auto-detects `VERCEL=1` and emits `.vercel/output`) |

### Database Tables (`supabase/migrations/`)
- `profiles` — display name, email, `account_status`
- `user_roles` — `app_role` assignments (`customer`, `vendor`, `admin`)
- `businesses` — storefront details, status (`pending` / `approved` / `rejected` / `suspended`), cover & logo paths
- `products` — catalog entries, `price`, `status`, `review_state`, `image_url`
- `promotions` — business offers, `valid_until`, `status`, `review_state`, `image_url`
- `inquiries` — customer-to-business messages
- `listing_events` — view-tracking events (`business_view`, `product_view`)
- `saved_listings` — per-user saved businesses and products

---

## 4. Project Structure

```text
LocalBiz/
├── public/
│   ├── favicon.svg                  # Vector storefront logo favicon
│   ├── favicon.ico                  # Alternate favicon fallback
│   └── robots.txt
├── src/
│   ├── assets/
│   │   ├── Images/                  # Updated business, product, offer & hero assets (.png/.avif/.jpeg/.webp/.jpg)
│   │   ├── localbiz-bakery.jpg      # Legacy bundled assets
│   │   ├── localbiz-marketplace-hero.jpg
│   │   ├── localbiz-produce.jpg
│   │   └── localbiz-textiles.jpg
│   ├── components/
│   │   ├── localbiz/
│   │   │   ├── media-image.tsx      # Signed private-media renderer (LocalBizImage)
│   │   │   ├── pages.tsx            # Public, vendor, auth, and admin page views
│   │   │   └── shared.tsx           # Logo, LogoMark, headers, footer, cards, search, layouts, charts
│   │   └── ui/                      # Radix / shadcn-style UI primitives
│   ├── hooks/
│   │   └── use-mobile.tsx
│   ├── integrations/
│   │   └── supabase/
│   │       ├── client.ts            # Lazy Proxy Supabase client (reads VITE_SUPABASE_* env vars)
│   │       └── types.ts             # Generated Supabase database types
│   ├── lib/
│   │   ├── error-capture.ts         # SSR error capture helper
│   │   ├── error-page.ts            # Fallback 500 HTML page
│   │   ├── localbiz-auth.ts         # Member session, profile & role subscription store
│   │   ├── localbiz-cloud.ts        # All Supabase queries, mutations, media signing & row converters
│   │   ├── localbiz-data.ts         # Types, categories, bundled fallback/supplemental listings & image resolvers
│   │   ├── use-localbiz-data.ts     # Vendor workspace data & private image hooks
│   │   └── utils.ts                 # cn() class helper
│   ├── routes/                      # TanStack Router file-based routes
│   │   ├── __root.tsx               # Root shell, fonts, favicon, Toaster, QueryClientProvider
│   │   ├── index.tsx                # /
│   │   ├── explore.tsx              # /explore
│   │   ├── saved.tsx                # /saved
│   │   ├── business.$slug.tsx       # /business/$slug
│   │   ├── product.$slug.tsx        # /product/$slug
│   │   ├── login.tsx                # /login
│   │   ├── register.tsx             # /register
│   │   ├── reset-password.tsx       # /reset-password
│   │   ├── vendor.*.tsx             # /vendor, /vendor/business, /products, /advertisements, /analytics, /settings
│   │   └── admin.*.tsx              # /admin, /admin/users, /admin/moderation
│   ├── test/
│   │   ├── app-routing.test.tsx
│   │   ├── localbiz-data.test.ts
│   │   └── setup.ts
│   ├── router.tsx                   # Per-request QueryClient + TanStack Router factory
│   ├── server.ts                    # SSR fetch entry with h3 error normalization
│   ├── start.ts                     # Server error + CSRF middleware
│   └── styles.css                   # Tailwind v4 @theme tokens & editorial palette
├── supabase/
│   ├── config.toml
│   ├── migrations/                  # 13 SQL migrations (schema, RLS, moderation, analytics, media bucket)
│   └── seed.sql                     # Idempotent Karnataka demo businesses, products & promotions
├── .env.example
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

---

## 5. Local Setup & Installation

### Prerequisites
- Node.js 22+ and npm
- A Supabase project (hosted or local CLI) with the migrations in `supabase/migrations/` applied

### Steps

1. **Clone the repository and install dependencies**
   ```sh
   git clone https://github.com/hardymaibam-lab/LocalBiz.git
   cd LocalBiz
   npm install
   ```

2. **Create `.env` from `.env.example`**
   ```sh
   # macOS / Linux
   cp .env.example .env

   # Windows PowerShell
   Copy-Item .env.example .env
   ```

3. **Populate Supabase environment variables** (from **Supabase Dashboard → Project Settings → API**):
   ```dotenv
   VITE_SUPABASE_PROJECT_ID="your-supabase-project-id"
   VITE_SUPABASE_URL="https://your-project-ref.supabase.co"
   VITE_SUPABASE_PUBLISHABLE_KEY="your-supabase-publishable-or-anon-key"
   ```
   > Never commit real keys or `.env` files. Only the publishable/anon client key is used by this app.

4. **Apply schema migrations and optional demo seed data**
   - Apply all files in `supabase/migrations/` in chronological order (via Supabase CLI or SQL Editor).
   - Optionally run [`supabase/seed.sql`](supabase/seed.sql) in the Supabase SQL Editor to insert sample Karnataka businesses, products, and promotions (uses `ON CONFLICT ... DO NOTHING`, safe to re-run).

5. **Run the development server**
   ```sh
   npm run dev
   ```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite + TanStack Start dev server |
| `npm run build` | Build client and SSR bundles (`.output/`, or `.vercel/output/` when `VERCEL=1`) |
| `npm run build:dev` | Build in development mode |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run Vitest unit & routing tests (`vitest run`) |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run lint` | Run ESLint across the repository |
| `npm run format` | Format files with Prettier |

TypeScript type-checking:
```sh
npx tsc --noEmit
```

---

## 6. Deployment (Vercel)

This repository does **not** use a `vercel.json` file. Nitro (`nitro@3.0.260603-beta`) automatically switches to the `vercel` preset when `VERCEL=1` is set during the build, generating `.vercel/output` with:
- Immutable caching headers for `/assets/(.*)`
- Filesystem handling for static assets (`public/` and bundled `assets/`)
- A catch-all serverless handler (`/__server`) for SSR routes

### Vercel Project Settings
- **Framework Preset**: `TanStack Start` (if listed) or `Other` — avoid plain `Vite`, which expects a static `dist/` SPA.
- **Install Command**: `npm install`
- **Build Command**: `npm run build`
- **Output Directory**: leave empty / default (Nitro emits `.vercel/output`)
- **Node.js Version**: `22.x` (note: Nitro's Vercel config defaults runtime to `nodejs24.x` when building with `VERCEL=1`)

### Environment Variables on Vercel
Add the same three variables for **Production** and **Preview**:
- `VITE_SUPABASE_PROJECT_ID`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Because Vite inlines `VITE_*` variables at build time, trigger a **Redeploy** after modifying them.

### Supabase Auth Redirect URLs
In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL**: `https://<your-vercel-domain>`
- **Redirect URLs**: `https://<your-vercel-domain>/reset-password`

*(If deploying manually with the Vercel CLI, add `.vercel` to `.gitignore` first so local link metadata is not committed.)*

---

## 7. Featured Businesses & Media Assets

All updated artwork lives in [`src/assets/Images/`](src/assets/Images/) and is imported statically via ES modules in [`src/lib/localbiz-data.ts`](src/lib/localbiz-data.ts) so Vite fingerprints and bundles `.png`, `.avif`, `.jpeg`, `.webp`, and `.jpg` files cleanly across dev, SSR, and production builds.

### Filename Conventions
Filenames containing spaces, middle dots (`·`), or apostrophes (`'`) are normalized to lowercase **kebab-case** on disk to avoid URL-encoding or bundler issues. Note that the original double-`l` spelling is preserved in `karavalli-breeze-cotton-shirt.webp`:

| Entity | Asset File (`src/assets/Images/`) |
| --- | --- |
| Homepage & Auth Hero | `hero-picture.png` |
| Bengaluru Bun House (Indiranagar) | `bengaluru-bun-house-indiranagar.jpeg` |
| Clay & Kiln Studio (Malleswaram) | `clay-kiln-studio-malleswaram.jpeg` |
| Kaveri Handlooms (Jayanagar) | `kaveri-handlooms-jayanagar.jpeg` |
| Malnad Harvest Market (Koramangala) | `malnad-harvest-market-koramangala.avif` |
| Karavali Everyday (Mangaluru) | `karavali-everyday.webp` |
| Bengaluru Bun Box (Pack of 6) | `bengaluru-bun-box.avif` |
| Speckled Stoneware Pour-Over | `speckled-stoneware-pour-over.avif` |
| Toda Table Runner | `toda-table-runner.jpeg` |
| Kanchipuram Saree | `deep-magenta-pink-kanchipuram-saree.avif` |
| Harvest Produce / Market Box | `harvest-produce.avif` |
| Karavali Breeze Cotton Shirt | `karavalli-breeze-cotton-shirt.webp` |
| Men's Boho Cotton Kurta | `mens-boho-cotton-kurta.jpg` |

### Image Resolution & Private Media
- **Vendor-uploaded media**: Stored in Supabase's private `localbiz-media` bucket (images ≤ 10 MB) and resolved at runtime via signed URLs inside [`LocalBizImage`](src/components/localbiz/media-image.tsx). External `http`, root-relative `/`, and `data:` URIs render directly without signing.
- **Fallback & supplemental resolution**: `toBusiness()` and `toProduct()` in [`src/lib/localbiz-cloud.ts`](src/lib/localbiz-cloud.ts) fall back to `getFallbackListingImage()` and `getFallbackProductImage()` when no uploaded URL is set; homepage offer tickets use `getFallbackOfferImage()`. Word-boundary matching is used for `"bun(s)"` so words like `"bundle"` resolve to the right category image.
- **Supplemental listings**: `Clay & Kiln Studio`, `Speckled Stoneware Pour-Over`, and `Men's Boho Cotton Kurta` are exported as `supplementalBusinesses` / `supplementalProducts` in `src/lib/localbiz-data.ts` (labelled as `Example`) and merged on `HomePage` and `BusinessDetailPage` only when not already returned from Supabase.
- **Performance note**: `hero-picture.png` is ~2.1 MB; converting it to WebP/AVIF is recommended if optimizing initial mobile load times.

---

## Testing & Verification

Run unit and routing tests (13 tests across 2 files):

```sh
npm test
```

- [`src/test/app-routing.test.tsx`](src/test/app-routing.test.tsx) — verifies `/` matches a route in `routeTree`.
- [`src/test/localbiz-data.test.ts`](src/test/localbiz-data.test.ts) — covers INR formatting, role checks, upload validation, event date filtering, product view grouping, discovery filters, example-listing detection, image fallback mappings, and Karnataka-date promotion visibility.
