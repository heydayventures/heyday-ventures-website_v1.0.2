# Heyday Ventures Website

Next.js 15 corporate site + admin CMS for GoDaddy shared cPanel (**512MB RAM** / 100GB disk / MySQL).

## Phase status

- Phase 1–4: complete
- **Phase 5 (current):** Hardening + GoDaddy pre-build deploy runbook

## Quick start (local)

```bash
cp .env.example .env
# Start Docker Desktop, then:
docker compose up -d
npx prisma migrate deploy
npm run db:seed
npm run dev
```

## Production (GoDaddy)

**Never run `npm run build` on the server.**

```bash
npm run build
npm run pack:deploy
```

Then follow [docs/DEPLOY-GODADDY.md](docs/DEPLOY-GODADDY.md). Smoke tests: [docs/SMOKE-CHECKLIST.md](docs/SMOKE-CHECKLIST.md).

CI artifact workflow: `.github/workflows/build-artifact.yml`.

## Hard constraints

| Rule | Value |
|---|---|
| Images | `images.unoptimized: true` (no sharp OOM) |
| DB | MySQL + `connection_limit=3` |
| Auth | Google + `AUTH_TRUST_HOST=true` (Passenger) |
| Media | External `MEDIA_ROOT`, served via `/api/uploads/[filename]` |
| Prisma | RHEL `binaryTargets` for CloudLinux |
| Deploy | Pre-build locally/CI → `npm install --omit=dev` + `npm run start` only |

## Scripts

```bash
npm run dev
npm run build          # local/CI only
npm run start
npm run pack:deploy    # zip-ready folder after build
npm run db:deploy
npm run db:seed
```
