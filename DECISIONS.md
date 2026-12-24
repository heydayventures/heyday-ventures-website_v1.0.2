# DECISIONS.md: technical decisions and iteration log

Short decision records. Add a new entry for any choice a future reader might question, and
never rewrite an old one: if it changes, add a new entry that supersedes it.

**Format:** `D-NNN · Title` · date · status (Accepted / Superseded by D-xxx) · context ·
decision · consequences.

---

## Platform and hosting

### D-001 · Build off the server, unoptimised images
Project setup · Accepted
- **Context:** GoDaddy shared cPanel gives the Node app 512 MB RAM; `next build` and `sharp` run out of memory.
- **Decision:** build in GitHub Actions or locally, upload `.next` etc., run only `npm run start` on the server. `images.unoptimized: true`.
- **Consequences:** product photos must be pre-sized WebP files in `public/`. Any new image pipeline must run at build time.

### D-002 · MySQL with a pool of three
Project setup · Accepted
- **Context:** shared hosting MySQL with tight memory and connection limits.
- **Decision:** `DATABASE_URL` always ends in `connection_limit=3`. Prisma `binaryTargets` include the RHEL engines for CloudLinux.

### D-003 · Database first, static catalog as fallback and seed
2026-12 · Accepted
- **Context:** the admin edits product specs, but local development often runs without a database.
- **Decision:** `src/lib/catalog.ts` is the seed and the fallback. Pages read the DB through `catalog-server.ts`, and use the static data only when the DB is empty or down.
- **Consequences:** a change to names or summaries in `catalog.ts` reaches production only after a sync. `db:seed-products` overwrites admin edits for **every** product, so targeted scripts (D-016) are preferred.

## Product catalogue

### D-004 · One URL scheme, built in one place
2026-12 · Accepted
- **Decision:** sensors `/products/sensors/<slug>`, dataloggers `/products/dataloggers/<slug>`, all other products `/products/<slug>`. Only `catalogProductHref()` builds them. Old `?model=`, `?discipline=` and `?category=` links redirect permanently.
- **Consequences:** search, sitemap, palette, quote drawer and cards stay consistent; tests assert the scheme.

### D-005 · Quote list available site-wide
2026-12 · Accepted
- **Decision:** `BomProvider` wraps the whole marketing layout. The drawer is loaded on first open (`next/dynamic`). It is reached from a left-edge "Quote" tab (`QuoteDock`) instead of the header, which was too cramped. It is called "Quote list" in the UI.

### D-006 · Header collapses below 1280 px
2026-12 · Accepted
- **Context:** at 1024–1279 px the nav's content (≈551 px) overflowed its slot (≈414 px), cramping the logo and icons.
- **Decision:** desktop nav from `xl` (1280 px); hamburger below.

### D-007 · Never show unconfirmed specs as values
2026-12 · Accepted
- **Decision:** spec values containing "confirm" are hidden (`isConfirmedSpec`) and listed as "being confirmed" with a datasheet link.
- **Consequences:** no placeholder figures reach buyers; tests guard it.

### D-008 · Compare removed from cards, page kept
2026-12 · Accepted
- **Decision:** compare toggles removed from product cards at the owner's request. `/products/compare` still works but has no entry point. Open item in `MEMORY.md`.

### D-009 · Hub shows four groups, each with its own category page
2026-12 · Accepted
- **Decision:** `/products` shows the signal chain and four groups (weather sensors, dataloggers, software, partner devices) with hover-revealed detail. Weather sensors, dataloggers, software and partner devices each have a category page. No flat list of every product.

### D-010 · Weather station: rows lead to cards pages
2026-12 · Accepted
- **Decision:** the station page lists eight measurements as rows that open on hover or focus. "Explore the range" opens `/products/sensors?type=<id>` (cards, tabs, comparison table). The station drawing has no selected state on this page; sensor detail pages still highlight their instrument.
- **Consequences:** `sensorDisciplineHref()` points at the cards page; old `?discipline=` URLs redirect.

### D-011 · Related products stay within one measurement
2026-12 · Accepted
- **Context:** a rain gauge page listed pyranometers to pad the "Related" row.
- **Decision:** related = same `subDiscipline` only; the section hides when empty. Partner devices pass `sameDiscipline={false}` to list each other.

### D-016 · Partner device copy in code, synced by a targeted script
2026-12-14 · Superseded by D-028
- **Decision:** long-form copy for the E-1500 and Sky InSight lives in `src/lib/partner-content.ts` (from heyday-ventures.com product pages). Names, summaries and specs sync to the DB with `npm run db:sync-partners` (dry run by default), touching only those two rows.

### D-017 · Partner device demos removed
2026-12-14 · Accepted (supersedes the interactive PvCurve / SkyScrubber pages)
- **Decision:** the illustrative I-V fault curves and cloud-ramp slider were removed with their code and styles at the owner's request. Partner pages use the same layout as sensor pages.

### D-018 · Detail pages without a section bar; one spec sheet
2026-12-14 · Accepted
- **Decision:** the sticky section bar was removed from sensor and partner pages (component deleted). Specifications render as one sheet with groups in two balanced columns and a "being confirmed" footer.

## Company pages and content

### D-012 · No placeholder statistics
2026-12-14 · Accepted
- **Decision:** About uses only figures the company publishes (25 GW+ of projects, 20+ years of leadership experience, one dedicated contact). The old 480+/12 GW/2,400/99.5% counters were removed.

### D-013 · One source for company details
2026-12-14 · Accepted
- **Decision:** `src/lib/company.ts` holds address, maps link, email, toll-free number and socials, used by the footer, About, Careers, Contact and structured data.

## Forms and security

### D-014 · Contact topic and phone go into the message
2026-12-14 · Accepted
- **Context:** the `ContactSubmission` table has no topic or phone column; a migration was not worth it for two optional fields.
- **Decision:** the API prefixes `Topic:` and `Phone:` lines to the stored message (`composeContactMessage`).
- **Consequences:** reports that filter by topic need text matching; revisit if the admin needs filters.

### D-015 · Honeypot and rate limit instead of a captcha on public forms
2026-12-14 · Accepted
- **Decision:** hidden `website` field (bots fill it; we return success and store nothing) plus 5 requests per minute per IP. reCAPTCHA v3 stays on admin login only.
- **Consequences:** the in-memory limiter suits one Node process (GoDaddy). Move to a shared store if the app is ever scaled out.

### D-019 · Dependency audit gate at "critical"; known highs accepted until upgrade
2026-12-21 · Accepted
- **Context:** `npm audit --omit=dev` reports 5 high and 1 moderate findings, all in `next` (bundled `postcss`) and the `prisma` / `@prisma/config` tree. The only fixes are major upgrades (Next 16, Prisma 7).
- **Decision:** CI blocks on **critical**, and reports everything else on every run without blocking. Plan the Next 16 + Prisma 7 upgrade as its own change (Prisma 7 needs `prisma.config.ts` and driver adapters; see the `prisma-upgrade-v7` skill).
- **Consequences:** review the report weekly (Dependabot PRs). Remove this exception when the upgrade lands.

## Quality and tooling

### D-020 · Tests on `node:test` with the `tsx` loader
2026-12-21 · Accepted
- **Context:** no test framework was installed; adding Jest or Vitest would add many dependencies.
- **Decision:** unit tests in `tests/*.test.ts`, run by `scripts/run-tests.mjs` (`node --import tsx --test`). `tsx` was already a dev dependency. Works on Node 20+ and on Windows shells.
- **Consequences:** browser and accessibility tests are manual for now (see `STANDARDS.md`). Add Playwright only when there's a flow worth automating end to end.

### D-021 · Dead-code clean-up and removed dependencies
2026-12-21 · Accepted
- **Decision:** deleted 19 unreferenced source files (old marketing rails, motion effects SplitText/ScrollStack, compare/quote toggles, cookie consent), 6 unused public files, 7 unused exports, and the packages `gsap`, `react-resizable-panels`, `class-variance-authority` and `tw-animate-css`. ESLint now runs with `--max-warnings=0`, and `npm run deadcode` (`scripts/find-dead-code.mjs`) keeps it that way in `npm run check`.
- **Consequences:** a cookie banner must be rebuilt if non-essential cookies are introduced.

### D-022 · Site search as a flat command palette
2026-12-14 · Accepted
- **Decision:** solid card (no neumorphic shadow) over a blurred backdrop. "Jump to" tiles shown before typing, results grouped with highlighted matches, keyboard navigation. The topic filter chips were removed as duplicate data. Floating docks hide while search is open. The ranking bug that matched every page was fixed.

### D-023 · Mobile action bar steps aside for the footer
2026-12-14 · Accepted
- **Decision:** `FooterWatch` sets `html[data-footer-in-view]`; the bar slides away so it never covers the footer.

### D-024 · Products page lists every product, filterable
2026-12-21 · Accepted (supersedes the four-group hub in D-009)
- **Decision:** `/products` shows all published products as cards (photo, kicker, name, maker, summary, up to three confirmed specs, badges, Add to quote). Filters: All, Weather monitoring sensors (with measurement sub-filters), Dataloggers, Software, Partner devices, plus a text filter. All cards are server-rendered; filters only hide cards. The filter lives in the URL (`?filter=weather&measure=rain`); old `?category=` links map to a filter instead of redirecting. `HubGroups` and `ActionSearchBar` were deleted.
- **Consequences:** the category pages (weather station, dataloggers, software, partner devices) remain for depth; the hub is the catalogue.

### D-025 · Sensor carousel inside each weather-station row
2026-12-21 · Accepted (revised the same day)
- **Decision:** a measurement row shows only icon, name, what it measures and the sensor count. Opening it (hover, focus, or always on touch screens) reveals "On site", "Used for", a carousel of that measurement's sensors as small cards (photo, name, maker, with arrows when they overflow) and a "See all N … sensors" button. A self-scrolling marquee was dropped: the panel opens on hover, which would always pause it.

### D-026 · One metadata helper; thin pages kept out of search
2026-12-21 · Accepted
- **Context:** pages that set no `openGraph` showed the root's generic title and no image when shared, and many pages had no canonical URL.
- **Decision:** every public page uses `buildMetadata()` / `metadataForPageSlug()` (`src/lib/seo.ts`): canonical, Open Graph and Twitter tags, a default 1200×630 share image (`src/app/opengraph-image.png`), and descriptions clipped to 160 characters. "Coming soon" sections (solutions, industries, news, blogs, knowledge) and `/products/compare` are `noindex, follow` and left out of the sitemap. Organization + WebSite structured data on every public page; CollectionPage/ItemList on `/products`; Product and BreadcrumbList on detail pages. `lang="en-IN"`, `og:locale` `en_IN`. Search Console / Bing verification via env vars.
- **Consequences:** when a coming-soon section gets content, remove its `noindex` and add it to `sitemap.ts`.

### D-027 · Corporate-site essentials
2026-12-21 · Accepted
- **Decision:** error pages for the public site, admin and root (`error.tsx`, `global-error.tsx`) that never show error details; a helpful 404; skip-to-content link; web manifest and theme colours; `/.well-known/security.txt`; admin marked `noindex`.

### D-028 · PV Analyzer and Sky InSight are Heyday products
2026-12-21 · Accepted (supersedes D-016)
- **Context:** the owner does not want the PV analyzer and sky imager presented as partner devices.
- **Decision:** both are listed with manufacturer "Heyday", with no Entec / Reuniwatt names, model numbers, trademarks or OEM photos anywhere on the site. Their page moved from `/products/partner-devices` to `/products/field-instruments` (permanent redirect); the product filter is "PV analyzer & sky imager". The database keeps the `partner-instruments` category slug and `PARTNER` archetype to avoid a migration. Copy lives in `src/lib/instrument-content.ts`; `npm run db:sync-catalog` (dry run by default) writes the change to the database. Entec and Reuniwatt were removed from the About page's manufacturer list. `references/products/partner-devices.md` stays as the internal record of the original sources.

### D-029 · No repeated labels at the top of a page
2026-12-21 · Accepted
- **Context:** "/products" showed "Products" as a breadcrumb and again as the kicker, and detail pages repeated the product name in the trail and the h1.
- **Decision:** kickers were reworded where they echoed the title ("Products" on /products became "Full catalogue"), and `CategoryHeader` drops any kicker equal to the title or the current crumb. Breadcrumbs appear only three levels deep or more (Products > Dataloggers > HS-DL 370 Pro), as the full trail including the current page; one- and two-level trails are not drawn but keep their BreadcrumbList structured data and the top spacing, so every page starts at the same height. Product counts are not shown anywhere (filters, measurement tabs, weather-station rows, "See all" buttons); the products grid announces results to screen readers only.

### D-030 · Weather-station rows open by default
2026-12-21 · Accepted (revises D-025)
- **Decision:** every measurement row starts open; a round chevron button (rotates with a slight overshoot, `aria-expanded`) folds it, and "Collapse all / Expand all" sits above the list. A folded panel is `inert`. Nothing opens or closes on hover. Wind (two Heysense anemometers) was added as a measurement; the cloud-cover row links to Sky InSight.

### D-031 · December 2026 brochure is the product source
2026-12-21 · Accepted
- **Decision:** products in the brochure that were missing were added (RaZON+, HS-RF010, HS-MTS0012, HS-ATHB009, HS-DUST, HS-UAN009, HS-AN009, HS-DL Edge, HS-DL X, HS-DL Lite) with the brochure's photos and only the facts it states; anything else is "Confirm on datasheet". CMS / EMS SKUs follow the brochure names SUN-CMS / SUN-EMS. The dataloggers category is now "Dataloggers and gateways".

### D-032 · Mobile menu mirrors the desktop mega menu; Industries hidden
2026-12-21 · Accepted
- **Decision:** below 1280 px the menu (`MobileMenu.tsx`) has Products / Solutions / Company tabs with a sliding pill, each menu's intro and quick links, and its groups as cards (icon, title, arrow, then each link's icon, name and hint), from the same `site-nav.ts` data and `MENU_COPY` as the desktop overlay. Home and Contact us stay at the bottom. Industries is out of the header (desktop and mobile) until its pages have content; its overlay pane is kept for later.

### D-033 · The quote list starts empty
2026-12-21 · Accepted
- **Decision:** visiting the weather-station page no longer adds an HS-DL 370 Pro to the quote list. The list only holds what the visitor adds.

### D-034 · Home product line is an always-visible bento
2026-12-21 · Accepted (replaces the hover accordion gallery)
- **Decision:** the home "Product line" shows all five families at once (`HomeProductLine.tsx`): weather station (large, real station photo), HS-DL loggers and gateways, SUN-SCADA / SUN-EMS / SUN-CMS (UI capture), PV Analyzer and Sky InSight, each with one sentence on what it does for the plant, three key points and a link. Stock Unsplash images and the GSAP accordion (`AccordionGallery`) were removed.

### D-035 · Rows that can be cut off say so (ScrollRow)
2026-12-21 · Accepted
- **Context:** scrollbars are hidden site-wide, so a filter row wider than a phone looked clipped.
- **Decision:** horizontally scrolling rows and tables use `src/components/ScrollRow.tsx`: faded edge on the side with more content and round arrow buttons, recomputed on resize and scroll. Used for the product filters and measurement chips, sensor-list tabs, careers filters, the sensor and logger comparison tables and the compare page (`scroll-row--plain`: arrows, no fade, because of pinned columns), the software phone screenshots and the home energy diagram. New scrollable rows should use it.
- **Also:** `gsap` was put back in `package.json`: the earlier clean-up removed it, but `MorphSlider` (home hero) still imports it, so a clean `npm ci` would have broken the build.

### D-036 · Home hero order and a real software video; own imagery in Continue exploring
2026-12-21 · Accepted
- **Decision:** the hero opens on "Solar + wind generation" (now linking to /products, since Industries is hidden), then the weather station. The fourth slide's stock globe video was replaced by a 12-second, 1080p loop (2.8 MB, was 29 MB) built from the real SUN-CMS, SUN-SCADA and mobile app screens, placed on the right, clear of the headline. "Continue exploring" uses our own photos and app screens instead of Unsplash; screens are top-aligned.
- **Rebuild the video:** the generator script is not in the repo; re-create it from the screens in `public/products/software/` if the UI changes.

### D-037 · Software hero slide uses a unique clip, not SUN-SCADA stills
2026-12-21 · Superseded by D-038
- **Context:** the owner asked for a unique software slide and no SUN-SCADA pictures on the home morph slider.
- **Decision:** `/hero/hero-software.mp4` is a cinematic plant-cabinet clip with a live network display, placed on the right and clear of the headline. Product UI captures stay on the software pages.
- **Consequences:** the slide no longer shows real SUN-SCADA / SUN-CMS screens.

### D-038 · Software hero mimics premium global operations software
2026-12-21 · Accepted (supersedes D-037)
- **Context:** the owner rejected the cabinet clip and asked the software slide to look like premium, globally used software.
- **Decision:** `/hero/hero-software.mp4` is a 12-second 1080p operations UI: fleet overview with a world map, a plant live view, and a mobile companion, placed on the right and clear of the headline. It uses no SUN-SCADA stills.
- **Consequences:** product screenshots stay on the software pages; the hero shows a designed software picture.

### D-039 · Weather hero is a generated, locked-off seamless loop
2026-12-21 · Accepted
- **Context:** the owner's Gemini reference clip had a watermark, a duplicated wind vane, a garbled dashboard, and only about 3 s of usable footage. The owner asked for a longer, production-ready clip generated from scratch.
- **Decision:** `/hero/hero-weather.mp4` is a 9-second 1080p loop (3.7 MB, was 12.6 MB), generated from the cleaned reference frame with first and last frames pinned. The camera stays locked off; moving or orbiting cameras made the generator invent extra vanes. The pyranometer, which the generator morphed, is restored from the first frame, and the last second crossfades into the first so the loop has no jump. The top arm carries one cup anemometer (speed) and one vane (direction). The display reads 850 W/m², 3.4 m/s, 245° and 22.8 °C as illustration, not live data.
- **Consequences:** the same poster feeds the product cards, the About page and the weather-station share image. The working scripts are not in the repo.

### D-040 · Heysense is presented as Heyday's in-house brand
2026-12-22 · Accepted
- **Decision:** Heysense gets a brand page, `/products/heysense`, with its sensors grouped by measurement and CollectionPage/ItemList structured data. It is also in the Products menu, site search and the sitemap. On the home Product line, its card replaces the software card. Below the cards, a "Software that runs the plant" row shows SUN-SCADA, SUN-CMS and SUN-EMS with their real screens. Heysense was removed from the About page's list of distributed manufacturers. Claims are limited to what the catalog and brochure state (no "European technology" or "made in India" wording until confirmed).

### D-041 · Hiding a product without deleting it
2026-12-22 · Accepted
- **Decision:** `src/lib/product-visibility.ts` lists products that stay in code, database and admin but are hidden from the site. BESS is the first. The static and database catalog, product menus, industries, home cards, Continue exploring, site search, sitemap, software page and the energy diagram all filter through it. `/products/[slug]` sets `dynamicParams = false`, so a hidden or unknown product is a real HTTP 404. To bring one back, remove its slug. Covered by `tests/visibility.test.ts`.

### D-042 · Solution pages go live (PM-KUSUM, URS, Industrial IoT)
2026-12-22 · Accepted
- **Decision:** `/solutions` and three solution pages now have full content from `src/lib/solutions-content.ts`: hero with proof points, what's included (one card per menu item, keeping the menu's #anchors), how it works, a dated context block with sources (PM-KUSUM scheme status), quote kits, why Heyday, FAQ (FAQPage structured data) and a call to action. They are indexable and in the sitemap; the other solutions (electrical panels, water, infrastructure) stay "coming soon" and noindex. Unknown slugs are real 404s (`dynamicParams = false`).
- **PM-KUSUM kits:** "weather station" and "weather station + SCADA" kits (`SOLUTION_KITS` in `station-kits.ts`) add to the same quote list. `StationKits` now takes kits, a title and a lead.
- **Facts:** PM-KUSUM dates and targets come from MNRE and trade-press coverage of MNRE memoranda, as of December 2026. Re-check them when MNRE issues PM-KUSUM 2.0 guidelines. Competitors offer RMS SCADA with SEDM integration, so the page offers to configure the RMS link to each state's specification; the owner must confirm SUN-SCADA / SUN-CMS can do this before launch.

### D-043 · "Solar power plant" wording for search
2026-12-22 · Accepted
- **Decision:** visible copy, titles and descriptions say "solar power plant(s)" instead of "solar plant(s)" or "the plant" where a searcher would use the full phrase (home product line and software row, hero, energy diagram, product and category titles, Heysense, sensor list titles, site description, manifest).

### D-044 · Home product line is one grid, software included
2026-12-22 · Accepted
- **Decision:** SUN-SCADA, SUN-CMS and SUN-EMS are cards in the same Product line bento as the hardware, in the order a reading travels (mast, sensors, logger, plant SCADA, fleet, energy management, then field instruments), with a small "Software" badge. The separate software row is gone.

### D-045 · One section rhythm; images keep their own shape
2026-12-22 · Accepted
- **Decision:** `--section-y` (globals.css) sets the space above and below every `co-section`: about 80 px between sections on phones and 104 px on desktop, matching the home page. Company, careers, solution and article pages share it. Solution pages alternate plain and tinted sections on their own (CSS `nth-of-type`), so two plain sections never stack whichever optional sections a solution has.
- **Images:** solution and article hero images are drawn at their real aspect ratio (width and height from the content file), so they fill the frame with no bands and no cropping. Cards keep one 16:10 frame; software captures sit whole in a dark screen frame.

### D-046 · News, knowledge articles and blogs go live; Resource library hidden
2026-12-22 · Accepted
- **Decision:** `/news`, `/knowledge` and `/blogs` list articles from `src/lib/articles.ts` (3 news, 4 guides, 3 blog posts) with article pages at `/<section>/<slug>` (`dynamicParams = false`), NewsArticle/TechArticle/BlogPosting structured data, contents list, related links, sources and a contact prompt. They are in the sitemap, site search and footer; the Company menu's featured card shows the newest guide.
- **Content rules:** product facts come from the catalog and the December 2026 brochure; outside facts (IEC 61724-1, PM-KUSUM) carry sources; no invented customers, figures or quotes. Author is "Heyday Ventures engineering team".
- **Resource library:** `/downloads` is listed in `HIDDEN_PAGE_PATHS` (product-visibility.ts): out of the menu, search and sitemap, and noindex, but the page and admin entry stay. Remove it from the set to bring it back.

### D-047 · Cookie consent and no third-party requests by default
2026-12-22 · Accepted
- **Decision:** a consent bar (`components/consent/`, `lib/consent.ts`) is fixed to the bottom edge for every new visitor until they accept or reject (no close button): Settings (link), Reject (outlined) and Accept (filled), flat with no neumorphic shadows, per the owner's reference. Settings opens a dialog with Analytics and Marketing switches, both off by default. Floating docks, the compare tray and the mobile product bar move up while the bar is shown. The choice is stored for 180 days in the first-party `hv_consent` cookie (version, time, categories, source) and can be changed from "Cookie settings" in the footer or on /cookies. A Global Privacy Control signal is recorded as "reject all". Any future analytics, chat or video embed must be wrapped in `<ConsentGate category="…">` and listed on /cookies; bump `CONSENT_VERSION` when categories change.
- **Fonts:** self-hosted with next/font (layout.tsx) instead of the Google Fonts stylesheet, so visitors' browsers no longer contact Google.
- **Open:** the home exhibitions rail still hotlinks stock photos from images.unsplash.com (the only remaining third-party request); replace them with the company's own exhibition photos. Industries (hidden) also use Unsplash.

### D-048 · Owner catalog changes (December 2026)
2026-12-22 · Accepted
- MS-80M and RS-MTS009 are no longer supplied: removed from the catalog and kits (kits use Heysense HS-MTS0012), listed in `DISCONTINUED_PRODUCT_SLUGS` so database rows stay hidden, old URLs 301 to the nearest range, and `db:sync-catalog -- --apply` unpublishes them.
- Renamed (slugs and URLs unchanged): HS-DL 330 4X RS485 → HS-DL 4X RS485, HS-DL 370 Pro → HS-DL Pro, HS-DL 370 Pro with Analog → HS-DL Pro with Analog, Sky InSight → Solar Forecasting (including the home energy diagram). `db:sync-catalog` renames them in the database.
- Heysense page order: module temperature, ambient temperature, wind, soiling, rain.
- "Spec sheet for tenders" (TSV copy card) removed from product downloads; the "Copy specs" button on the specification table stays.
- Installed capacity is 45 GW+ (home and About). Head office address now starts "31/25 - 31/30 |" and links to Google Maps everywhere it is shown. Legal pages no longer show a "Last updated" date.
- The owner's WMS photo is the station image on the home product line, About, PM-KUSUM, articles, Continue exploring and the WMS share image (`heyday-wms-station-wide.webp`: sky extended either side to 16:10).

### D-049 · Cloud cover is its own product (PCCD)
2026-12-22 · Accepted
- **Decision:** the weather-station "Cloud cover" row no longer points to Solar Forecasting (a different product). It lists the PCCD Passive Cloud Cover Detector by Optical Sensor Sweden AB (`/products/sensors/pccd`), with the owner's two site photos cleaned (watermark, timestamp and tools cropped out, light tone correction). Output interface and accuracy are "Confirm on datasheet".
- Also: the "Copy specs" button on specification tables is removed (with the TSV helper); unused images deleted (old WMS photos, old weather hero video and poster).

### D-050 · Form email, bot protection and Google Analytics
2026-12-22 · Accepted
- **Email:** before this, no form sent email; submissions were only stored in the database (admin panel). Contact, careers and quote forms now also email MAIL_TO over SMTP (`lib/mailer.ts`, nodemailer, loaded on demand). A submission succeeds if either the database save or the email works, so one outage alone never loses an enquiry. Plain-text mails with Reply-To set to the visitor. `npm run mail:test` checks the settings. The company mailbox domain (heydayventures.co.in) is on Zoho Mail (India data centre), so SMTP is smtp.zoho.in or smtppro.zoho.in (paid plans), port 465, with an app-specific password if 2FA is on.
- **Bot protection (`lib/form-guard.ts`, no third party by default):** honeypot on all three forms; a signed, timestamped token from `/api/form-token` (HMAC with AUTH_SECRET) that must come back with every post; posts under 3 s or with more than 3 links are dropped silently; same-origin check; 5 per minute and 20 per day per IP. Optional Cloudflare Turnstile when TURNSTILE keys are set.
- **Google Analytics 4:** `NEXT_PUBLIC_GA_MEASUREMENT_ID`; the tag loads only after the visitor accepts Analytics (`components/consent/GoogleAnalytics.tsx`), with Google signals and ad personalisation off; withdrawing consent disables it and deletes the _ga cookies. `CONSENT_VERSION` is now 2, so every visitor is asked again. Form successes send a `generate_lead` event (form name only, never personal data). Cookie and Privacy pages list GA.

### D-051 · A page for every solution item; Connects to on loggers and software
2026-12-23 · Accepted
- **Solution item pages:** every item of the three live solutions has its own page at `/solutions/<solution>/<item>` (URS: SCADA, PPC, CMS, Advanced Analytics, AMS/CMMS, EMS; PM-KUSUM: Components A, B, C; Industrial IoT: remote monitoring, energy metering, gateways). Content lives in `src/lib/solution-items.ts`; the page is `SolutionItemPage`. The overview pages stay, their cards link to the item pages ("More about …"), and the Solutions menu, sitemap and home energy diagram link to the item pages. Unknown items are 404s (`dynamicParams = false`). Owner decisions: PPC is a module of SUN-SCADA; Advanced Analytics and AMS/CMMS are modules of SUN-CMS; SCADA, CMS and EMS pages describe use cases and link to the product pages. Grid-code and PM-KUSUM facts carry sources (CEA, MNRE, PM-KUSUM portal, PIB).
- **Connects to:** dataloggers (weather loggers and gateways) and software (SUN-SCADA, SUN-CMS, SUN-EMS, mobile app) now show the same four-stage signal path as sensors (`pdp/signal-paths.ts`, `SignalPath`, `ConnectsToSection`).
- **WMS thumbnails:** hover and keyboard focus lift the card, zoom the photo and slide in a "View" pill; respects reduced motion.

### D-052 · Live GA4, reCAPTCHA v3 on forms, Zoho SMTP; logger photos
2026-12-23 · Accepted
- **Google Analytics:** measurement ID G-X2V2Q6K2QT (stream "Heyday Website", https://www.heyday-ventures.com). Verified: no Google request before consent; after Accept, gtag loads and a page_view hit is sent; Reject deletes the _ga cookies and disables the tag.
- **reCAPTCHA v3** (same keys as the admin login) now also protects contact, careers and quote forms: loaded only when a visitor first focuses a form, token per action (contact / careers / quote), checked server-side with RECAPTCHA_MIN_SCORE. Low scores are dropped silently; forged or missing tokens get a "reload and send again" message. The floating badge is hidden and each form shows Google's required notice. Turnstile support was removed. Cookie and Privacy pages mention it.
- **Mail:** SMTP via Zoho India (smtp.zoho.in:465, notification@sun-scada.com) to MAIL_TO. Verified with a real contact-form submission on localhost.
- **Datalogger pages:** the selected model's photo replaces the rotating 3D wireframe (kept only as a fallback for a model without a photo). Products still without a photo (line drawing): HS-RF009, HS-MTS009, TA-PT100, 3S-SMS-MB, 3S-SMS-MB-M, PR1-V.

### D-053 · Pre-launch security review
2026-12-23 · Accepted
- **Added:** Content-Security-Policy and COOP headers (next.config.ts; dev adds eval and the HMR socket); admin login brute-force limits (10 per email, 20 per IP per 15 min); admin upload content check (magic bytes, script-free SVG) and a sandboxing CSP on served uploads; announcement links limited to site paths and http(s); health check rate-limited.
- **Checked, no change needed:** admin middleware and per-route session checks, server actions, form validation and bot guard, no secrets in git, escaped JSON-LD, robots/noindex, all 87 sitemap pages 200 with no broken internal links.
- **Owner actions:** see LAUNCH-CHECKLIST.md (nodemailer 11 and next 15.5.31 upgrades with the dev server stopped, production .env values, reCAPTCHA domains, unverified home figures and events, legal review).

### D-054 · Production site URL and the nodemailer peer override
2026-12-23 · Accepted
- **Context:** canonical URLs, the sitemap and admin sign-in used localhost. next-auth still declares nodemailer 7 as an optional peer, so npm refuses nodemailer 11 unless peer checks are relaxed. Next 15.5.31 is the current 15.5 patch.
- **Decision:** `.env.production` sets `NEXT_PUBLIC_SITE_URL` and `AUTH_URL` to `https://www.heyday-ventures.com`. Local `.env` stays on localhost and overrides it in development. The production `AUTH_SECRET` lives only in git-ignored `.env.production.local` and on the server. `.npmrc` sets `legacy-peer-deps=true`. The deploy artifact includes `.npmrc` and `.env.production`.
- **Consequences:** a production build must be redone after the site URL changes, because `NEXT_PUBLIC_SITE_URL` is baked in at build time. The GoDaddy environment must use the same URL and the new secret.

### D-055 · Branded 404 with real 404 status
2026-12-24 · Accepted
- **Context:** the 404 page was a bare list without the site header or footer. Unknown product and sensor URLs also answered HTTP 200 (soft 404): `products/layout.tsx` awaits the catalog, so `(marketing)/loading.tsx` streams the skeleton before the page can call `notFound()`.
- **Decision:** `app/not-found.tsx` renders `NotFoundView` (centred outlined 404, short message, navigation buttons to products, the weather station, solutions and contact, and Back to home) inside `MarketingChrome`, which the marketing layout now also uses. Middleware checks `/products/*` against `lib/product-routes.ts`, the same lists the pages build from, and rewrites unknown paths to a route that doesn't exist, so the response is a real 404 before any page code runs. A catch-all route was rejected: it sits under `loading.tsx` and also answers 200.
- **Consequences:** a new product, sensor or logger page needs its slug known to `product-routes.ts` (static catalog or `PRODUCT_PAGES`). Middleware now runs on `/products` as well as `/admin`.

---

## Iteration log

| Date | Change |
|---|---|
| 2026-12 (early) | Product page plan; quote list site-wide; sensor/logger URL scheme; spec tables with pending figures; hub regrouped; category pages for dataloggers, software, partner devices. |
| 2026-12 (early) | Weather station drawing refinements; header breakpoint fix; DHI shows only DHI products. |
| 2026-12-14 | Weather station rows + sensor cards pages; measurement icons and "Used for" tags; footer-aware mobile bar; site search redesign. |
| 2026-12-14 | About rebuilt from live content; Careers and Contact refined; company details centralised; honeypot + topics on contact. |
| 2026-12-14 | Leadership photos; partner device content and photos; partner pages on the sensor layout; demos removed; section bar removed; spec sheet redesign; breadcrumb redesign. |
| 2026-12-15 | Leadership cards made compact; new heading. |
| 2026-12-23 | Pre-launch security review: CSP, login limits, upload checks; LAUNCH-CHECKLIST.md. |
| 2026-12-23 | Next 15.5.31 and nodemailer 11; production site URL `https://www.heyday-ventures.com`. |
| 2026-12-24 | Company tab lit on every Company page; Contact-style header on every page; branded 404 with header and footer, real 404 for unknown product URLs. |
| 2026-12-23 | GA4 live, reCAPTCHA v3 on forms, Zoho SMTP, logger photos. |
| 2026-12-23 | 12 solution item pages; Connects to on loggers and software; WMS thumbnail hover. |
| 2026-12-22 | Form email notifications, bot protection and consent-gated Google Analytics. |
| 2026-12-22 | Flat sticky cookie bar; PCCD cloud cover product; Copy specs removed; unused images deleted. |
| 2026-12-22 | Cookie consent banner and self-hosted fonts; MS-80M and RS-MTS009 removed; HS-DL and Solar Forecasting renames; 45 GW+; new address and WMS photo. |
| 2026-12-22 | Software cards in the home product line; one section rhythm; solution hero images at their own ratio; news, knowledge and blogs live; Resource library hidden. |
| 2026-12-22 | Solutions hub and PM-KUSUM, URS and Industrial IoT pages with kits and FAQs; new home WMS photo; solar power plant wording. |
| 2026-12-22 | Heysense brand page and home card; software row (SUN-SCADA, SUN-CMS, SUN-EMS); BESS hidden via product-visibility.ts; real 404s for unknown product slugs. |
| 2026-12-21 | Hero slides 1↔2 swapped; new software hero video from real screens; own images in Continue exploring. |
| 2026-12-21 | Home product line as an always-visible bento; ScrollRow for clipped rows and tables; gsap restored to package.json. |
| 2026-12-21 | Mobile menu redesigned like the mega menu; Industries hidden; quote list starts empty; full breadcrumbs restored; station photo removed from the weather-station page. |
| 2026-12-21 | PV Analyzer and Sky InSight as Heyday products (field instruments); brochure products and photos added; wind measurement; weather-station rows open by default with a toggle; no repeated labels at the top of pages. |
| 2026-12-21 | Products page as a filterable grid of every product; thumbnail carousels on weather-station rows; SEO pass (metadata helper, share image, structured data, sitemap, noindex for coming-soon pages); error pages, 404, skip link, manifest, security.txt. |
| 2026-12-21 | Dead-code clean-up; unused packages removed; tests, CI quality gates, Dependabot; AGENTS/MEMORY/DECISIONS/WORKFLOWS/STANDARDS, agent roles, references/, skills and MCP audit. |
| 2026-12-21 | Software hero uses a unique clip (no SUN-SCADA stills); mobile menu opens with a height and fade animation; home monitored capacity is 25 GW+. |
| 2026-12-21 | Software hero replaced with a premium global operations UI clip. |
| 2026-12-21 | Weather hero replaced with a generated 9 s seamless loop: one anemometer, one vane, no watermark. |

### D-054 · One quote validator for browser and server; admin login redesign
- `src/lib/validators/quote.ts` holds every quote rule (name 2–120 letters, email, company ≤160,
  phone 7–15 digits, note 12–2000, 1–40 lines, qty 1–999). The drawer checks fields on blur and
  on Send; `/api/quotes` uses the same schema and returns `{ error, fields }` so server messages
  land under the right input. Unknown products return a plain sentence naming them.
- Admin login: domain notice removed. Split screen (brand panel with signal trace, form side),
  icons in inputs, show/hide password, Caps Lock warning, inline errors, spinner, one generic
  failure message (no account enumeration), callbackUrl limited to same-site paths, noindex.

### D-055 · Hero slides 2 and 4 back to the committed clips
- Slide 2 (weather station) and slide 4 (software) use the clips from commit 1d0ae71 again:
  `hero-weather.mp4?v=17` and `hero-software.mp4?v=9` (earth and network). This replaces the
  newer clips described in the earlier software and weather hero decisions.
- The replaced clips (`hero-software-v14`, `hero-weather-solar`) are kept in `/_archive/hero/`,
  which is git-ignored and not served.

### D-056 · Lighter hero clips, WMS mast, real exhibitions
- All four hero clips re-encoded to 1080p H.264 (CRF 23, max 3.2 Mb/s, no audio, faststart):
  3.6–4.8 MB each, down from 6–33.5 MB. SSIM against the originals is 0.976–0.991. Cache keys bumped.
- `heyday-wms-station-wide.webp`: the mast now continues below the logger box to the frame edge,
  so the box no longer floats in the sky on tall cards.
- `/exhibitions` replaces the placeholder events (stock photos, unconfirmed shows) with real ones:
  WFES 2026 (stand 7443, India Pavilion), Solar & Storage Live London 2026 (H68), REI Expo 2026
  (C-101); upcoming WFES 2027 and Solar & Storage Live Thailand 2027 (stands TBA). Data in
  `lib/events.ts`; upcoming/past is decided by date (page revalidates daily). Each show has an
  .ics at `/exhibitions/<id>/calendar` and ExhibitionEvent JSON-LD. Photos are WebP with EXIF/GPS removed.

### D-057 · Hosted datasheets, Downloads page live
- Datasheets are compressed (Illustrator editing data removed, images 220 dpi JPEG, RGB,
  linearised): 943 MB of source PDFs became ~23 MB. Only products on the website get one:
  `lib/datasheets.ts` maps catalog slug -> `public/datasheets/<file>.pdf` (11 products today).
  A URL set in the admin panel still wins. Products without one show "Request datasheet",
  which prefills the contact form. The Downloads page is no longer hidden or noindex.
- WFES 2027 lead photo is the Abu Dhabi skyline (Wadiia, CC BY-SA 4.0) instead of Capital Gate.

### D-058 · GoDaddy Node.js Hosting build
- `build` is `prisma generate && next build` (webpack). `next build --turbopack` hung on
  GoDaddy for 5+ minutes; Next 15.5 has no `--webpack` flag (webpack is the default).
- `start` is `scripts/start.mjs`: `prisma migrate deploy` when DATABASE_URL is set
  (non-fatal), then `next start -H 0.0.0.0 -p $PORT`.
- Fonts moved from next/font/google to next/font/local (src/app/fonts, OFL), so the build
  needs no network. Lint is skipped during `next build` (CI and `npm run check` lint).
- Verified: clean webpack build in ~1 min on a 2-core machine; start script serves on $PORT.
- Guide: docs/DEPLOY-GODADDY-NODEJS-HOSTING.md.

### D-059 · Performance pass and mobile menu motion
- GTmetrix's browser had no WebGL, MorphSlider threw, and the whole home page fell into
  the error boundary ("This page didn't load"), which also caused the 0.4 CLS on the footer.
  MorphSlider now falls back to cross-fading posters (FallbackEngine); OglViewport checks
  for a null GL context before use.
- Hero: the first poster is server-rendered as an <img> (fetchpriority high, 828px copy for
  phones), WebGL starts after load + idle and fades in over it; only the visible and next
  clips download, the rest as the slider reaches them (was all four at once, ~17 MB).
- Mega-menu industry photos are warmed after idle instead of preloaded on every page.
  Footer ParticleText is code-split and loads when the footer is in view.
- Brand logos (3486 px, 116 KB) -> 1040 px, 12 KB; client logos -> 160 px tall, 2–14 KB;
  favicon 139 KB -> 9 KB.
- Mobile menu: opens top-down (panel unrolls, rows stack down) and closes bottom-up; the
  corner radius no longer animates from 9999px while opening (the "round flash").
