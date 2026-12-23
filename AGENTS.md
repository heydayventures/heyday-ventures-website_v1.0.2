# AGENTS.md: coding standards and engineering rules

Rules for every contributor, human or AI agent, working on the Heyday Ventures
website. Tools that read `AGENTS.md` (Codex, Cursor, Windsurf, Copilot, Gemini)
load this file directly; Claude Code loads it through `CLAUDE.md`.

## Read first, in this order

| File | What it holds | When to update it |
|---|---|---|
| `AGENTS.md` (this file) | Standards, rules, roles | When a rule changes |
| [`MEMORY.md`](MEMORY.md) | How the project works today, open items | When the project's shape or an open item changes |
| [`DECISIONS.md`](DECISIONS.md) | Why things are the way they are | Every non-obvious technical or product decision |
| [`WORKFLOWS.md`](WORKFLOWS.md) | Dev, test, debug, deploy steps | When a command or pipeline changes |
| [`STANDARDS.md`](STANDARDS.md) | SOLID, OWASP, accessibility, quality gates | When a gate or standard changes |
| [`references/`](references/README.md) | Verified facts: specs, company data, versions | When a fact is verified or corrected |
| [`docs/SKILLS-MCP-AUDIT.md`](docs/SKILLS-MCP-AUDIT.md) | Agent skills, Ponytail, RTK, MCP servers | When a skill or server is added or removed |

## Project in one paragraph

Next.js 15 App Router site (React 19, TypeScript strict, Tailwind v4, Turbopack) with an
admin CMS (Auth.js v5, Prisma 6 on MySQL). It markets Heyday Ventures' solar weather
stations, dataloggers, software and partner devices, collects quote lists and contact
enquiries, and runs on GoDaddy shared cPanel hosting with **512 MB RAM**, so it is built in
CI or locally and only started on the server. See `MEMORY.md` for the map.

## Hard constraints (never break these)

1. **Never build on the server.** `next build` runs locally or in GitHub Actions only.
2. **`images.unoptimized: true`** stays in `next.config.ts` (no `sharp` on 512 MB).
3. **MySQL `connection_limit=3`** in every `DATABASE_URL`.
4. **CMS uploads live in `MEDIA_ROOT`**, outside the app, served by `/api/uploads/[filename]`. Never in `public/`.
5. **`AUTH_TRUST_HOST=true`** in production (Phusion Passenger proxy).
6. **Don't commit secrets.** `.env` is gitignored; `.env.example` lists every variable with no values.
7. **Don't run destructive database commands** (`prisma migrate reset`, `db push --force-reset`,
   dropping tables) without the owner's explicit yes. `npm run db:seed-products` overwrites
   admin edits to every product, so use the targeted scripts in `scripts/` instead.

## Coding standards

### TypeScript and React
- `strict` TypeScript. No `any`, no `@ts-ignore`; use `unknown` plus a type guard or a Zod parse.
- Server Components by default. Add `"use client"` only for state, effects, browser APIs or
  event handlers, and keep client components small (leaf components).
- One responsibility per component; data shaping lives in `src/lib/`, not in JSX.
- Import through the `@/` alias (`@/lib/...`, `@/components/...`), never long `../../..` chains.
- Export only what another module uses. The dead-code check in `WORKFLOWS.md` must find nothing.

### Data and content
- **Products:** `src/lib/catalog.ts` is the static source and the seed. At runtime pages
  read the database through `getCatalog()` / `getCatalogCategory()` / `getCatalogProduct()`
  in `src/lib/catalog-server.ts`, falling back to the static catalog only when the DB is empty.
- **Product URLs** are built only by `catalogProductHref()`. Never hand-write `/products/...` for a product.
- **Company details** (address, phone, email, socials) come only from `src/lib/company.ts`.
- **Facts on the site must be verified.** Numbers, specs, names and claims come from
  `references/` (with a source) or from the owner. No placeholder statistics, no invented
  specs. An unconfirmed spec value contains the word "confirm" and is hidden by
  `isConfirmedSpec()` and listed as pending instead.
- Long-form PV Analyzer / Sky InSight copy lives in `src/lib/instrument-content.ts` (Heyday products: no OEM names, D-028); About copy in
  `src/lib/about.ts`; careers in `src/lib/careers.ts`.

### Forms and APIs
- Every request body is parsed with a **Zod schema** in `src/lib/validators/`, shared by the
  route and its tests. Reject unknown enum values; cap every string length.
- Public POST routes are **rate limited** (`src/lib/rate-limit.ts`) and the contact and
  careers forms carry a **honeypot** field (`website`).
- Every `/api/admin/*` handler calls `requireAdmin()` itself; middleware protects only
  `/admin` pages.
- Never put user input into `dangerouslySetInnerHTML`. The only allowed use is
  structured data through `src/components/marketing/JsonLd.tsx`, which escapes `<`.
- Errors returned to visitors are plain sentences; never leak stack traces or SQL.

### Styling
- Tailwind v4 plus one CSS file per feature, with a short class prefix:
  `pdp-` product detail, `cat-` category pages, `co-` company pages (shared),
  `ab-` About, `cr-` Careers, `ct-` Contact, `pd-` partner devices, `wms-` weather station,
  `ss-` site search, `hub-` products hub.
- Colours, radii and fonts come from CSS variables (`--color-*`, `--font-*`). No hex colours
  for brand colours.
- New surfaces are **flat**: hairline border, solid surface, at most one soft shadow. No
  neumorphic shadows inside overlays or over blurred backgrounds.
- Every hover effect has a `:focus-visible` equivalent; every animation stops under
  `prefers-reduced-motion: reduce`.
- Check light and dark themes, and widths 375 px, 1024 px, 1280 px and 1440 px.

### Accessibility (WCAG 2.2 AA)
- Semantic landmarks and one `h1` per page; headings in order.
- Every interactive element is reachable and operable by keyboard, with a visible focus ring.
- Images have meaningful `alt` text, or `alt=""` when decorative.
- Form fields have a `<label>`; errors are linked with `aria-describedby` and focus moves
  to the first invalid field.
- Text contrast is at least 4.5:1 (3:1 for large text and UI parts).

## Engineering rules

1. **Smallest change that works.** Prefer deleting code to adding it. No speculative
   abstractions, options or files ("you aren't gonna need it").
2. **No new dependency without a `DECISIONS.md` entry** saying why the platform or an
   existing package can't do it. Remove a dependency in the same change that drops its last import.
3. **Leave the quality gates green.** `npm run check` must pass before handing work back.
4. **Record decisions.** Any choice a future reader would question goes in `DECISIONS.md`
   with date, context, decision and consequences.
5. **Keep memory current.** When an open item in `MEMORY.md` is resolved or a new one
   appears, update it in the same change.
6. **Git:** commit, push, stash or reset only when the owner asks. Never rewrite published history.
7. **Browser:** don't open or drive a browser unless the owner asks in that conversation
   (`.cursor/rules/no-browser-until-asked.mdc`).
8. **Ask before** deleting user content, running destructive DB commands, changing
   production environment variables or deploying.

## Agent roles: Design → Architecture → Development → QA → Deployment

Each role has a definition in `agents/` (Claude Code subagent format; other tools can read
them as prompts). To use them as Claude Code subagents, copy them once into `.claude/agents/`
(see `WORKFLOWS.md` §1). Work flows left to right. Each hand-off produces an artifact, and the next role does not start until its gate passes.

| # | Role | Owns | Hands off | Gate to pass on |
|---|---|---|---|---|
| 1 | **Design** (`design`) | UX flows, layout, copy tone, accessibility intent | A short design brief: user goal, screens/states, breakpoints, light/dark notes, a11y notes | Owner approves the brief |
| 2 | **Architecture** (`architecture`) | Data flow, file/route placement, contracts, risks | A plan: files to touch, data sources, schema/API changes, DECISIONS entry if needed | Plan respects the hard constraints and `STANDARDS.md` |
| 3 | **Development** (`development`) | Code and styles | A diff plus a summary of changes and any new tests | `npm run check` green; dead-code check clean |
| 4 | **QA** (`qa`) | Verification, regressions, a11y, security review | QA report: what was tested, results, defects | Report has no open defects of severity high |
| 5 | **Deployment** (`deployment`) | CI artifact, release notes, server steps, smoke test | Release note plus smoke-test results | `docs/SMOKE-CHECKLIST.md` passes on production |

Small fixes may collapse roles 1–3 into one pass, but QA (role 4) is never skipped.

## Definition of done

- [ ] Behaviour matches the request at all four widths, light and dark.
- [ ] `npm run check` (typecheck, lint with zero warnings, tests, dead-code check) passes.
- [ ] No unused exports introduced (see `WORKFLOWS.md` → Dead-code check).
- [ ] Any new fact on the page is in `references/` or confirmed by the owner.
- [ ] `MEMORY.md` / `DECISIONS.md` updated if the change affects them.
