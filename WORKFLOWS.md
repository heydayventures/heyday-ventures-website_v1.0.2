# WORKFLOWS.md: development, testing, debugging and deployment

Every command here is defined in `package.json` or `scripts/`. If you change one, update
this file in the same change.

## 1. First-time setup (local)

```bash
cp .env.example .env            # fill in values; never commit .env
docker compose up -d            # local MySQL (see docker-compose.yml)
npm ci                          # .npmrc sets legacy-peer-deps for nodemailer 11
npx prisma generate
npx prisma migrate deploy
npm run db:seed                 # admin pages, blocks, products
npm run admin:create -- you@heydayventures.com 'StrongPassword'   # optional
npm run dev                     # http://localhost:3000
```

**Enable the agent roles in Claude Code** (once per clone; `.claude/` is per developer):

```powershell
# Windows PowerShell
New-Item -ItemType Directory -Force .claude\agents | Out-Null; Copy-Item agents\*.md .claude\agents\
```
```bash
# macOS / Linux
mkdir -p .claude/agents && cp agents/*.md .claude/agents/
```

Without a database the public site still renders from the static catalog. Admin, forms
and quotes need MySQL.

## 2. Daily development loop

1. **Pick up context:** read `MEMORY.md` (open items) and the latest `DECISIONS.md` entries.
2. **Plan** with the agent roles in `AGENTS.md` (Design → Architecture → Development → QA → Deployment).
3. **Branch:** `git switch -c feat/<short-name>` (only commit when the owner asks).
4. **Code** to `AGENTS.md`'s standards. Run the dev server with `npm run dev`.
5. **Check fast while you work:**
   ```bash
   npm run typecheck
   npx eslint <changed files>
   npm run test
   ```
6. **Before hand-off:** `npm run check` (typecheck + lint with zero warnings + tests +
   dead-code check), and a visual pass at 375 / 1024 / 1280 / 1440 px in light and dark.
7. **Record:** update `MEMORY.md` / `DECISIONS.md` if the change affects them.

## 3. Quality gates (commands)

| Gate | Command | Blocks CI |
|---|---|---|
| Type check | `npm run typecheck` | Yes |
| Lint (ESLint 9 + next config, zero warnings) | `npm run lint` | Yes |
| Unit tests (`tests/*.test.ts`) | `npm run test` | Yes |
| Dead-code check (unreferenced files) | `npm run deadcode` | Yes |
| All four above | `npm run check` | Yes |
| Dependency audit, critical | `npm run audit:security` | Yes |
| Dependency audit, full report | `npm run audit:report` | No (see D-019) |
| Production build | `npm run build` | Yes |

CI: `.github/workflows/ci.yml` runs all of these on every pull request and push to
`main`/`master`. `build-artifact.yml` runs `npm run check` before it builds the deploy bundle.
Dependabot (`.github/dependabot.yml`) opens weekly update PRs that must pass the same gates.

### Writing tests
- Put tests in `tests/<area>.test.ts` and use `node:test` with `node:assert/strict`. Import app code through `@/`.
- Test pure logic in `src/lib/` and validators, not React markup. Keep each test independent; no network, no database.
- `npm run test` finds every `*.test.ts` under `tests/`. To run one file: `node --import tsx --test tests/catalog.test.ts`.

### Dead-code check
`npm run deadcode` (`scripts/find-dead-code.mjs`) follows imports from every route,
layout, API handler, middleware, script, seed and test. It fails if any file under `src/`
is unreachable. It is part of `npm run check`. Unused **exports** inside used files are
not detected; ESLint's `no-unused-vars` covers locals, so review exports by hand when you
remove a feature.

If you remove a package's last import, also `npm uninstall <pkg>` in the same change.

## 4. Database workflows

| Task | Command | Notes |
|---|---|---|
| New migration (dev) | `npm run db:migrate -- --name <change>` | Commit the generated SQL |
| Apply migrations | `npm run db:deploy` | Safe in production |
| Seed CMS + catalog | `npm run db:seed` | First setup |
| Re-seed **all** products | `npm run db:seed-products` | ⚠ Overwrites admin edits to every product |
| Add new catalog products, sync category titles, rewrite field instruments + SUN-CMS/EMS | `npm run db:sync-catalog` → `-- --apply` | Dry run first; leaves other admin edits alone |
| Unpublish retired products | `npm run db:unpublish-retired` → `-- --apply` | Dry run first |
| Browse data | `npm run db:studio` | Local only |

Never run `prisma migrate reset` or `db push --force-reset` against a shared or production database.

## 5. Debugging playbook

| Symptom | Likely cause | Fix |
|---|---|---|
| Page shows old product text | Reading DB rows seeded earlier | Run the targeted sync, or check `getCatalog()` fell back to static |
| `PrismaClientInitializationError` | MySQL down or `DATABASE_URL` wrong | `docker compose up -d`; check `.env` |
| `@prisma/client did not initialize` | Client not generated after schema change | `npx prisma generate`, restart dev server |
| Edits not showing in dev | Stale Turbopack cache | Stop dev server, delete `.next/`, restart |
| Hydration warning | Client-only value (date, `window`) in server render | Move into a client component or `useEffect` |
| Header icons cramped | Width between 1024 and 1279 px | Expected: hamburger shows below 1280 px (D-006) |
| Form returns 429 | Rate limit, 5 per minute per IP | Wait a minute; tests and bots trip it |
| Upload 400 "Invalid filename" | Path traversal guard | Use the stored name from the media library |
| `/api/health` says database down in prod | Pool exhausted or wrong host | Check `connection_limit=3`, restart the app in cPanel |

Useful probes: `GET /api/health` (DB status), the browser console, `npm run db:studio`.

## 6. Deployment pipeline (GoDaddy cPanel)

```
PR → "Quality gates" CI green → merge to main
   → "Build production artifact" workflow (check + build + bundle)
   → download artifact heyday-godaddy-bundle
   → upload to the cPanel app root (never touch MEDIA_ROOT)
   → on server: npm install --omit=dev && npx prisma generate && npx prisma migrate deploy
   → restart the Node app in cPanel
   → run docs/SMOKE-CHECKLIST.md
```

Local alternative to CI: `npm run build && npm run pack:deploy` → `deploy-bundle/`.
Full server guide: `docs/DEPLOY-GODADDY.md`. Environment variables: `.env.example`.

### Release checklist
- [ ] CI green on the merge commit; audit report reviewed.
- [ ] Migrations reviewed (no destructive SQL) and backed up: export the DB from cPanel first.
- [ ] Data scripts needed by this release run in dry-run mode, then `--apply`.
- [ ] Smoke checklist passed; `/api/health` returns `database: "up"`.
- [ ] Release note added to the `DECISIONS.md` iteration log.

### Rollback
1. Re-upload the previous artifact (GitHub keeps them 14 days, so keep a local copy of the last good bundle).
2. Restart the app. If a migration ran, restore the DB export taken before the release;
   Prisma has no automatic down-migrations.
