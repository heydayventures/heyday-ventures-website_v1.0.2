# Motion effects and product photos

Local motion components in `src/components/motion/`, built on `framer-motion` or plain CSS.
Every effect switches off when the visitor's OS asks for reduced motion.

_Updated 2026-12-21: SplitText and ScrollStack were removed (unused, DECISIONS D-021)._

## Which effect goes where

| Effect | Component | Where |
|---|---|---|
| **PageTransition**: soft fade between marketing pages | `PageTransition.tsx` | `src/app/(marketing)/template.tsx` |
| **Reveal**: fade-up on scroll, CSS scroll timelines, content in SSR HTML | `Reveal.tsx` | Home, About, Careers, Coming-soon pages, legal pages |
| **ScrollExpand**: frame grows as it scrolls into view | `ScrollExpand.tsx` | Weather station drawing |
| **AnimatedContent**: fade/scale in on view | `AnimatedContent.tsx` | Datalogger detail, software screens |
| **SpotlightCard**: soft crimson glow follows the pointer | `SpotlightCard.tsx` | Sensor cards (`/products/sensors?type=…`) |

Notes:
- Reveal needs no hydration; browsers without scroll timelines show content without motion.
- SpotlightCard paints an overlay only (no transforms), so it is safe around cards with their own layout animation.
- New effects need a `prefers-reduced-motion` fallback and a line in this table.

## Navigation rules on product pages

- Filter-style links (measurement tabs, logger model, software screen tabs) use `scroll={false}` so the page keeps its position.
- Categories with their own page (`CATEGORY_PAGE` in `src/lib/catalog.ts`) open it instead of filtering; old `/products?category=…` links redirect.

## Product photos

Photos live in `public/products/` as WebP and are mapped to catalogue slugs in
`src/lib/product-images.ts` (`PRODUCT_IMAGES` main photo, `PRODUCT_GALLERY` extra angles).
Sizes: tiles 960×600 (16:10); detail-page gallery 1600×1000. Use `fit: "contain"` for
products shot on white so they aren't cropped. The credit shows as a chip on the photo.
Products without a photo show their line drawing.

Current photos are official manufacturer images of the exact model, or owner-supplied
photos (Entec E-1500, Sky InSight on site, leadership portraits).
`tests/content-integrity.test.ts` fails if a mapped photo file is missing.

To add a photo: save `public/products/<name>.webp`, add an entry for the slug in
`PRODUCT_IMAGES`, run `npm run test`.
