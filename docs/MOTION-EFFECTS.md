# Motion effects and product photos

React Bits–style effects used on the marketing site. They are local components
built on `framer-motion` (already a dependency) — React Bits itself is not
installed. Every effect is switched off when the visitor's OS asks for reduced
motion; the pinned stacks are also switched off on phones.

## Which effect goes where

| Effect | Component | Where |
|---|---|---|
| **SplitText** — title words blur in one by one | `src/components/motion/SplitText.tsx` | Main heading on Weather Monitoring, Dataloggers, all Software pages, PV Analyzer and Sky Forecast |
| **ScrollExpand** | `src/components/motion/ScrollExpand.tsx` | Weather station diagram and the Software sample screen |
| **ScrollStack** | `src/components/motion/ScrollStack.tsx` | "From the roof to the fleet desk" section at the bottom of `/products` (4 category cards with product counts and links); the info blocks on Software pages (Deployment, Specs, Protocols, Roles); the four career tracks on `/careers` |
| **AnimatedContent** | `src/components/motion/AnimatedContent.tsx` | Product grid cards, Weather Monitoring sensor cards and comparison table, Datalogger specs table and port list, PV Analyzer and Sky Forecast visuals; About "How we work" and values; Careers facts and hiring steps |
| **SpotlightCard** — soft crimson glow follows the mouse | `src/components/motion/SpotlightCard.tsx` | Product grid cards and Weather Monitoring sensor cards |

Notes:

- SplitText is a server component (CSS only), so headings are in the server
  HTML and never wait for hydration.
- SpotlightCard paints an overlay only (no transforms), so it is safe around
  cards that run their own layout animation (Quick Inspect).
- ScrollStack needs card-like children with a solid background. Flat rows
  (e.g. About values) overlap unreadably when pinned — use AnimatedContent there.
- On `/products` the range deck parks at `topOffset={12.5}` (rem) so it sits
  below the sticky filter bar.

## Navigation rules on the product pages

- Filter-style links (sensor discipline, compare, logger model, software
  screen tabs, PV fault tabs, hub filter chips) use `scroll={false}` so the
  page keeps its position.
- Categories listed in `CATEGORY_PAGE` (`src/lib/catalog.ts`) — Weather
  Monitoring Station and Dataloggers — open their own page from the hub tabs
  and the signal chain instead of filtering the grid. Old
  `/products?category=…` links for them redirect to the page.

## Product photos

Photos live in `public/products/` (16:10 WebP) and are mapped to catalog
slugs in `src/lib/product-images.ts`. A card with a photo shows it in a 16:10
frame (2:1 on the Weather Monitoring sensor cards); Quick Inspect shows the
photo with a credit line. Cards without an entry keep the line drawing.

Current photos are official manufacturer images of the exact model (the SMP
10-A / 10-V / 22-A share Kipp & Zonen's SMP-series housing photo).

Still without a photo:

- Heysense sensors (HS-RF009, HS-SR009, HS-MTS009, HS-MTS0010, 3S-SMS-MB,
  3S-SMS-MB-M) and HS-DL dataloggers — need Heyday's own product shots.
- EKO MS-80M (EKO no longer publishes it; its successor MS-80SH looks
  different), PR1-V, TA-PT100, RS-MTS009, Entec E-1500 — no verified photo of
  the exact model found.
- Software platforms — no physical product; they keep their drawings.

To add a photo: export a 16:10 image (960×600 works well), save it as
`public/products/<name>.webp`, and add an entry for the SKU's slug in
`PRODUCT_IMAGES`.
