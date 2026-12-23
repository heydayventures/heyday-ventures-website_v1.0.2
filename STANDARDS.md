# STANDARDS.md: standards and quality gates

What "good" means for this codebase, and the automated or manual gate that enforces each
standard. Coding conventions are in `AGENTS.md`; commands are in `WORKFLOWS.md`.

## 1. Quality gates

| Gate | Standard it enforces | How | Where | Blocking |
|---|---|---|---|---|
| G1 Type check | Type safety, contracts between modules | `npm run typecheck` (TS strict) | Local, CI | Yes |
| G2 Lint | React/Next rules, hooks rules, unused code, a11y lint rules in `eslint-config-next` | `npm run lint` (zero warnings) | Local, CI | Yes |
| G3 Unit tests | Business rules: URLs, specs, search, form validation, content integrity | `npm run test` | Local, CI | Yes |
| G4 Dead code | No unreferenced files | `npm run deadcode` | Local, CI | Yes |
| G5 Dependency audit | OWASP A03 supply chain | `npm run audit:security` (critical) + `audit:report` | CI, weekly Dependabot | Critical only (D-019) |
| G6 Build | Production build compiles | `npm run build` | CI | Yes |
| G7 Accessibility review | WCAG 2.2 AA (section 4) | Manual checklist, keyboard + screen reader spot check, Lighthouse a11y ≥ 95 | QA role, per release | Yes for new pages |
| G8 Security review | OWASP Top 10:2025 (section 3) | Checklist below for any change touching API, auth, forms, uploads or headers | QA role | Yes |
| G9 Smoke test | Production works | `docs/SMOKE-CHECKLIST.md` | Deployment role, after deploy | Yes |

`npm run check` = G1 + G2 + G3 + G4. CI (`.github/workflows/ci.yml`) runs G1–G6 on every
pull request.

## 2. SOLID, applied to this Next.js app

| Principle | What it means here | Example in the code |
|---|---|---|
| **S**ingle responsibility | A component renders; a `lib/` module decides. Pages compose; they don't compute. | `specs.ts` groups specs; `SpecTable.tsx` only renders them |
| **O**pen/closed | Extend with data, not with `if` chains in components | New sensor = a row in `catalog.ts` + a photo entry; no component edits |
| **L**iskov substitution | Anything typed as a `CatalogProduct` works in every product component, whether it came from the DB or the static catalog | `getCatalog()` returns the same shape from either source |
| **I**nterface segregation | Components take the few props they use, not whole objects | `ProductActions` takes `slug, sku, name, datasheetUrl` |
| **D**ependency inversion | UI depends on `lib/` functions, not on Prisma | Pages call `getCatalogProduct()`, never `prisma.product` directly |

## 3. Security: OWASP Top 10:2025 mapping

| Risk | Controls in place | Known gaps / to do |
|---|---|---|
| A01 Broken Access Control | Middleware guards `/admin`; every `/api/admin/*` handler calls `requireAdmin()`; company-domain allow-list; upload path-traversal guard | Add a test that every admin route calls `requireAdmin()` |
| A02 Security Misconfiguration | `poweredByHeader: false`; `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS in `next.config.ts`; secrets only in env | No Content-Security-Policy yet (needs a nonce plan for inline JSON-LD and Next scripts) |
| A03 Software Supply Chain Failures | Lockfile + `npm ci`; `npm audit` gate; Dependabot; unused packages removed | High findings pending Next 16 / Prisma 7 upgrade (D-019) |
| A04 Cryptographic Failures | bcrypt password hashes; HTTPS + HSTS; Auth.js signed sessions with `AUTH_SECRET` | none known |
| A05 Injection | Prisma parameterised queries; Zod validation with length caps on every body; no user input in `dangerouslySetInnerHTML`; JSON-LD escapes `<` | none known |
| A06 Insecure Design | Honeypot + rate limits on public forms; dry-run-first data scripts; quote requests carry no prices, so nothing client-sent is billed | In-memory limiter is per process (fine on one GoDaddy process) |
| A07 Authentication Failures | reCAPTCHA v3 on admin login; domain allow-list; generic login errors | No login lockout counter |
| A08 Software or Data Integrity Failures | CI-built artifact; migrations reviewed; no runtime code download | Sign or checksum the deploy bundle |
| A09 Logging & Alerting Failures | `/api/health`; submissions stored in DB | No alert on new enquiries or on errors; add email notification + error log review |
| A10 Mishandling of Exceptional Conditions | API routes catch DB errors and return 503 with a plain message; forms show retry text; catalog falls back to static data | `error.tsx` for public and admin, `global-error.tsx` and a 404 exist (D-027); add server-side error logging/alerts |

**Security review checklist (G8):** input validated with Zod and length-capped · auth
checked in the handler · rate limit on public writes · no secrets or stack traces in
responses · no new third-party script without a decision entry · file paths resolved with
the media guard · new env vars added to `.env.example` without values.

## 4. Accessibility: WCAG 2.2 AA checklist (G7)

- **Perceivable:** text contrast ≥ 4.5:1 (≥ 3:1 large text and UI components) in **both** themes;
  meaningful `alt` text; no information by colour alone (e.g. "being confirmed" chips also say so in text).
- **Operable:** everything works by keyboard; visible `:focus-visible` ring; no keyboard
  traps (dialogs close with Esc and return focus); hover-revealed content also opens on
  focus and stays open on touch (`@media (hover: none)`); targets at least 24×24 px;
  motion stops under `prefers-reduced-motion`.
- **Understandable:** one `h1`, headings in order; labels on every field; errors named in
  text, linked by `aria-describedby`, focus moved to the first error; consistent navigation.
- **Robust:** valid landmarks (`header`, `nav`, `main`, `footer`); ARIA only where HTML
  can't express it; dialogs use `role="dialog"` + `aria-modal`; live regions for copy/sent states.
- **Check:** Tab through the page; zoom to 200 %; test at 375 px; Lighthouse accessibility;
  one screen-reader pass (NVDA on Windows) on new flows.

## 5. SEO standards

- Every public page exports metadata through `buildMetadata()` / `metadataForPageSlug()` with its canonical `path`.
- Titles: specific, about 60 characters before the " · Heyday Ventures" suffix; descriptions 70–160 characters (longer ones are clipped).
- One `h1` per page; descriptive `alt` on every image; real `<a href>` links for every product (no JS-only navigation).
- Thin or unfinished pages are `noindex: true` and absent from `sitemap.ts`.
- Structured data only through `JsonLd`; facts in it must match the page.
- After launch: submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## 6. Testing standards

- Every bug fix in `src/lib/` gets a test that fails without the fix (e.g. the search-ranking test).
- Tests are deterministic: no network, no database, no clock-dependent assertions.
- Content-integrity tests guard references between data and files (photos, slugs). Keep them passing rather than deleting them.
- End-to-end browser tests are out of scope until a flow needs it (D-020). Until then the
  QA role runs the manual checks in sections 3–4 and the smoke checklist.

## 7. Performance budget (512 MB host)

- No new client-side library above ~30 KB gzip without a decision entry.
- Images: WebP, sized to their display (product tiles 960×600, gallery 1600×1000, portraits 800×1000).
- Heavy components (`BomDrawer`, WebGL viewports) load on demand with `next/dynamic`.
- Keep database queries to what a page shows; pool limit is 3.
