# Hosting: GoDaddy shared cPanel

**Sources:** `README.md`, `docs/DEPLOY-GODADDY.md`, `next.config.ts`, `.env.example`.
**Verified:** 2026-12-21 against the repository (not against GoDaddy's current plan sheet).

| Constraint | Value | Consequence in code |
|---|---|---|
| Memory | 512 MB RAM | No `next build` on the server; `images.unoptimized: true` |
| Disk | 100 GB | CMS media lives outside the app folder (`MEDIA_ROOT`) |
| Runtime | Node.js app under Phusion Passenger, Node 20.x | `AUTH_TRUST_HOST=true` |
| Database | MySQL | `connection_limit=3` in `DATABASE_URL` |
| OS | CloudLinux (RHEL family) | Prisma RHEL `binaryTargets`; `npx prisma generate` on the server |
| Media | `MEDIA_ROOT` (e.g. `/home/USER/heyday_media_uploads`) | Served by `/api/uploads/[filename]`; survives redeploys |

Required environment variables: see `.env.example` (`DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`,
`AUTH_TRUST_HOST`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`,
`RECAPTCHA_SECRET_KEY`, `RECAPTCHA_MIN_SCORE`, `MEDIA_ROOT`).
