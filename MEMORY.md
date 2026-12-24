# MEMORY.md: project knowledge and persistent context

What a new contributor or agent needs to know about the project today. Keep it current:
when something here stops being true, fix it in the same change. History and reasons
belong in `DECISIONS.md`, not here.

_Last reviewed: 2026-12-21_

## The business

Heyday Ventures is a solar PV product specialist in Noida, India, and an authorised distributor for Kipp &
Zonen, Lufft and Red Lion, and makes its own Heysense sensors. It sells weather monitoring stations and sensors, its own
HS-DL dataloggers and gateways, SUN-SCADA / SUN-EMS / SUN-CMS / BESS software, and two field
instruments sold as Heyday products: the PV Analyzer (I-V curve tracer) and Sky InSight
(all-sky imager). The owner wants these two shown as company devices: no partner or OEM
names on the site (D-028). Product line-up source: the December 2026 brochure
([`references/products/brochure-2026-12.md`](references/products/brochure-2026-12.md)). Visitors are procurement
and O&M teams at utilities, IPPs and EPCs. The site's job: explain the stack, let buyers
build a **quote list**, and collect **enquiries** and **job applications**.
Verified company facts: [`references/company.md`](references/company.md).

## Stack

Next.js 15.5 (App Router, Turbopack) · React 19.1 · TypeScript 5.9 strict · Tailwind 4 ·
Prisma 6.19 on MySQL · Auth.js (next-auth 5 beta) · Zod 4 · framer-motion · lucide-react.
Exact versions: [`references/stack.md`](references/stack.md).

## Hosting

GoDaddy shared cPanel, Node app under Phusion Passenger, **512 MB RAM**, MySQL. Built in
GitHub Actions (`build-artifact.yml`) or locally, uploaded, then `npm run start`. Details:
[`references/hosting-godaddy.md`](references/hosting-godaddy.md) and `WORKFLOWS.md`.

## Map of the code

```
src/app/(marketing)/      public site (layout = MarketingChrome: header, footer, BomProvider, QuoteDock, consent)
src/app/not-found.tsx     404 for unknown URLs, wrapped in MarketingChrome (real 404 status)
  page.tsx                home
  about/ careers/ contact/                company pages (shared CompanyPages.css)
  products/page.tsx       signal chain, then every product as cards with filters (?filter=&measure=)
  products/weather-monitoring-station → products/[slug] (WeatherStation)
  products/sensors/        cards per measurement (?type=pyranometer|dhi|…)
  products/sensors/[slug]  sensor detail page (PDP)
  products/dataloggers/[slug]  logger detail
  products/software/       platform rows → products/[slug] (SoftwareStage)
  products/partner-devices/ → products/pv-analyzer | sky-forecast (PartnerPdp)
  products/compare/        side-by-side compare (no entry points at the moment)
  solutions/ industries/ downloads/ news/ blogs/ knowledge/ legal pages
src/app/(admin)/admin/    CMS: pages/blocks, announcements, media, products (specs only),
                          quotes inbox, contact submissions
src/app/api/              contact, quotes, uploads, health, draft, auth, admin/*
src/components/marketing/ site components; catalog/ = product UI; catalog/pdp/ = detail parts
src/lib/                  data + logic (catalog, company, about, careers, partner-content,
                          product-images, wms-measurements, site-search, validators/, auth, prisma)
tests/                    node:test suites run by scripts/run-tests.mjs
references/               verified facts and specs
```

## How data flows

- **Products:** `src/lib/catalog.ts` (static) → seeded into MySQL → read by
  `getCatalog()` (`catalog-server.ts`). The static catalog is used **only when the database is
  empty or unreachable**, so local dev without a DB still shows everything. The admin panel
  edits specs, badges and datasheet URLs only; names and summaries come from the seed or the
  targeted sync scripts.
- **URLs:** sensors `/products/sensors/<slug>`, loggers `/products/dataloggers/<slug>`,
  everything else `/products/<slug>`, all via `catalogProductHref()`. Middleware answers any
  other `/products` URL with a real 404 (`isKnownProductPath` in `lib/product-routes.ts`), so a
  new product page needs its slug there too; `tests/product-routes.test.ts` checks every link.
- **Photos:** `public/products/*.webp`, mapped in `src/lib/product-images.ts`
  (`PRODUCT_IMAGES` main, `PRODUCT_GALLERY` extra angles). Team portraits in `public/team/`.
- **Quote list:** client-side `BomProvider` (whole marketing layout) → `/api/quotes` →
  `BomQuoteRequest` table → admin quotes inbox.
- **Contact and careers forms:** → `/api/contact` (Zod schema in `lib/validators/contact.ts`,
  honeypot, 5 per minute per IP) → `ContactSubmission` table. Topic and phone are prefixed to
  the message (no extra columns). **Nobody is notified by email yet.**
- **CMS pages:** `Page` + `ContentBlock` rows with draft/publish and preview (`/api/draft`).
- **Media:** uploaded to `MEDIA_ROOT`, served by `/api/uploads/[filename]` with path-traversal checks.

## UI conventions in force

- Header: on every marketing page it is transparent over the hero and becomes the capsule on scroll, so each new page must open with a hero that leaves room for it (`co-hero` or similar). The active top-level tab follows its menu: Company is lit on every page listed in the Company menu (`isCompanyPath` in `site-nav.ts`).
- Product detail pages (sensors, field instruments) share one layout: breadcrumb trail →
  gallery (credit chip on the photo) beside tags, title, key figures, Add to quote / Datasheet
  → spec sheet → connects-to / station / downloads / related. No sticky section bar.
- Weather station page: every measurement row is open by default (On site, Used for, sensor
  carousel, "See all N … sensors"); a round chevron button folds a row, "Collapse all" folds all.
- Breadcrumbs show only from three levels deep (Products > Dataloggers > HS-DL 370 Pro); no product
  counts on any page (D-029).
  Kickers never repeat the h1 or the current crumb (D-029).
- Mobile menu: tabs + cards like the desktop mega menu (D-032). Industries is hidden from the header. Opening and closing expand the header to the viewport with a fade.
- Home hero software slide shows premium global operations software, not SUN-SCADA stills (D-038). At a glance, installed capacity is 45 GW+. The weather slide is a generated 9 s seamless loop with one anemometer and one vane (D-039).
- The quote list starts empty; nothing is pre-added (D-033).
- Hide a product without deleting it: add its slug to `src/lib/product-visibility.ts` (BESS is hidden; D-041).
- Solution item pages: `src/lib/solution-items.ts` (one entry per `<solution>/<item>`), `SolutionItemPage` (D-051). Connects to paths: `components/marketing/catalog/pdp/signal-paths.ts`.
- Before launch: LAUNCH-CHECKLIST.md lists owner actions (dependency upgrades, production .env, content to confirm). New third-party scripts/images/iframes must be added to the CSP in next.config.ts (D-053).
- Forms: email via `lib/mailer.ts` (SMTP_* and MAIL_* in .env; `npm run mail:test`), bot checks in `lib/form-guard.ts` + `components/forms/useFormGuard.tsx` (D-050). Google Analytics: `NEXT_PUBLIC_GA_MEASUREMENT_ID` (G-X2V2Q6K2QT), consent-gated. Forms also use reCAPTCHA v3 (D-052). Production .env on GoDaddy needs the same GA, reCAPTCHA and SMTP values.
- Cookie consent: `lib/consent.ts` + `components/consent/` (D-047). Wrap any future third-party script in `<ConsentGate>` and list it on /cookies. Fonts are self-hosted via next/font.
- Discontinued products: `DISCONTINUED_PRODUCT_SLUGS` (MS-80M, RS-MTS009) plus 301s in next.config.ts (D-048). Logger names: HS-DL 4X RS485, HS-DL Pro, HS-DL Pro with Analog; Sky InSight is now "Solar Forecasting" (slug `sky-forecast`). Cloud cover = PCCD by Optical Sensor Sweden (`pccd`), not Solar Forecasting (D-049).
- News, knowledge and blogs: content lives in `src/lib/articles.ts` (block format documented there); add an article by adding an entry. Covered by `tests/articles.test.ts` (links must resolve, images must exist).
- Hidden pages: `HIDDEN_PAGE_PATHS` in `src/lib/product-visibility.ts` (Resource library `/downloads` for now, D-046).
- Section spacing: `--section-y` in globals.css drives `co-section` (D-045).
- Heysense = Heyday's in-house sensor brand; brand page `/products/heysense` (D-040).
- Any row or table that can be wider than the screen goes in `ScrollRow` (fade + arrows; D-035).
  The station drawing has no selected-red state on that page; sensor pages still highlight theirs.
- Site search is a flat command palette with "Jump to" tiles. While it's open, the
  announcement pill and Quote tab hide (`html[data-site-search-open] .floating-dock`).
- Mobile action bar on detail pages hides while the footer is on screen (`FooterWatch`).
- SEO: every page's metadata comes from `buildMetadata()` in `src/lib/seo.ts` (D-026).
- Header switches to the hamburger below 1280 px (the full nav doesn't fit narrower).

## Open items (owner action or confirmation needed)

| Item | Where | Status |
|---|---|---|
| Contact/quote submissions send no email notification | `/api/contact`, `/api/quotes` | Needs an SMTP/provider decision |
| Head office: live site says New Delhi, this site says Noida | `src/lib/company.ts` | Using Noida until confirmed |
| Office line (+91) 11 6926 1931 from the live site not used | `src/lib/company.ts` | Add if still in service |
| Lufft and Red Lion one-line descriptions were written by us | `src/lib/about.ts` | Confirm wording |
| Sky InSight shows "Protocol: MQTT" from a pre-existing badge | DB / admin panel | Confirm or remove |
| Exhibition photos on the home rail are hotlinked from Unsplash (third-party request) | `src/lib/events.ts` | Replace with own photos |
| News articles need owner review (product launch wording, dates) | `src/lib/articles.ts` | Confirm before launch |
| PM-KUSUM kits and the SEDM/RMS link offer need owner confirmation | `station-kits.ts`, `solutions-content.ts` | Confirm before launch |
| Station kits (Class A utility, C&I) are drafts | `src/lib/station-kits.ts` | Sales to confirm |
| Brochure products, field-instrument rebrand, new category titles not yet in production DB | run `npm run db:sync-catalog` then `-- --apply` | Pending owner run |
| Brochure products have features but few figures (range, accuracy, output) | `catalog.ts` specs marked "Confirm on datasheet" | Waiting on datasheets |
| HS-DL Pro vs HS-DL photo: long board assumed to be the 370 Pro | `src/lib/product-images.ts` | Confirm |
| "Sky InSight" product name, and OEM agreement allowing Heyday branding | catalog / owner | Confirm |
| Retired reference cells still published in DB | run `npm run db:unpublish-retired -- --apply` | Pending owner run |
| Cloud-cover row points to Sky InSight; no station cloud sensor in the catalog | `wms-measurements.ts` | OK unless a sensor is added |
| Datasheet PDFs for the PV Analyzer and Sky InSight | `datasheetUrl` in admin | Waiting on files |
| Five high-severity audit findings need Next 16 / Prisma 7 | see DECISIONS D-019 | Upgrade planned |
| `/products/compare` has no links to it | product UI | Keep or remove: owner to decide |
| Production site URL is in `.env.production`; the GoDaddy Node app may still have localhost | `NEXT_PUBLIC_SITE_URL`, `AUTH_URL` | Set both to `https://www.heyday-ventures.com` on the server, then rebuild and redeploy |
| Search Console / Bing verification tokens | `.env` `NEXT_PUBLIC_*_SITE_VERIFICATION` | Add after verifying the domain, then submit `/sitemap.xml` |
| Industries and three solutions are "coming soon"; Resource library hidden | noindex (D-026) | Remove noindex + add to sitemap when content ships |
| No cookie banner (the unused `CookieConsent` was deleted 2026-12-21) | legal | Add if analytics or marketing cookies are introduced |

## Owner preferences

- Owner: Avinash. Works in SCADA/energy-management and knows the domain well.
- Leave changes **uncommitted** unless asked to commit.
- Wants production-ready output: no placeholder data, light and dark themes, mobile checked.
- Reviews in the browser at `localhost:3000` on a 13" laptop. Layout must not feel cramped
  at 1280–1440 px.
