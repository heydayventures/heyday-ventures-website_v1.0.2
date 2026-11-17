# E2E Smoke Checklist

## Local / CI

- [ ] `npm run build` succeeds on a machine with adequate RAM
- [ ] `images.unoptimized` is `true` in `next.config.ts`
- [ ] Security headers present (`X-Content-Type-Options`, `X-Frame-Options`, HSTS)
- [ ] `/robots.txt` and `/sitemap.xml` resolve
- [ ] `/api/health` returns JSON

## With MySQL + Google OAuth

- [ ] `npx prisma migrate deploy` + `npm run db:seed`
- [ ] Unauthenticated `/admin` redirects to `/admin/login`
- [ ] Email/password login works for `@heydayventures.com` / `@heydayventures.co.in`
- [ ] Non-company email is denied even with a password hash
- [ ] reCAPTCHA v3 runs on login (production keys set)
- [ ] Edit Home hero → Preview draft shows new copy
- [ ] Publish → anonymous `/` shows published copy
- [ ] Contact form creates a submission; admin inbox can mark read
- [ ] Upload image to Media → file under `MEDIA_ROOT`, URL `/api/uploads/...`
- [ ] Delete media removes file + DB row
- [ ] Path traversal `/api/uploads/../package.json` rejected

## GoDaddy production

- [ ] Deployed via pre-built `.next` (no on-server build)
- [ ] `AUTH_TRUST_HOST=true`
- [ ] `DATABASE_URL` includes `connection_limit=3`
- [ ] `MEDIA_ROOT` points outside app root and survives redeploy
- [ ] reCAPTCHA domain list includes production host
- [ ] Process stays up under light browsing on 512MB
