# Launch checklist (security review, 23 Dec 2026)

Status after the pre-launch review. ✅ done in code · ⬜ owner action.

## Security: done in code
- ✅ Content-Security-Policy (next.config.ts): only this site, Google Analytics, reCAPTCHA and Unsplash images may load; no plugins, no framing by other sites, forms post only to this site. Tested with GA, reCAPTCHA, admin login and product pages: no violations.
- ✅ Other headers: HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Cross-Origin-Opener-Policy, Permissions-Policy; `X-Powered-By` off.
- ✅ Admin: every /admin page behind login (middleware); every /api/admin route and server action checks the session; only @heydayventures.com / .co.in or allow-listed users; bcrypt passwords; reCAPTCHA v3 on login; **new:** 10 attempts per 15 min per email and 20 per IP.
- ✅ Admin uploads: type, size (5 MB) and **new** content check (file bytes must match the image type; SVGs with scripts or event handlers refused). Uploaded files are now served with a sandboxing CSP, so even an SVG opened directly can't run code. Path traversal blocked.
- ✅ Announcements: links must be a site path or http(s) (no `javascript:` links).
- ✅ Public forms: validation (zod), honeypot, signed form token, 3-second minimum, link-stuffing filter, same-origin check, 5/min and 20/day per IP, reCAPTCHA v3.
- ✅ Health check rate-limited (it queries the database).
- ✅ No secrets in git (current files and history checked); `.env` is git-ignored.
- ✅ Structured data is escaped; no user HTML is rendered.
- ✅ robots.txt blocks /admin and /api; admin pages are noindex.
- ✅ 87 sitemap pages return 200; no broken internal links.

## Dependencies: owner action
Stop `npm run dev` first (Windows locks files in node_modules), then:

```
npm install nodemailer@^11.1.0 --legacy-peer-deps
npm install next@15.5.31 eslint-config-next@15.5.31 --legacy-peer-deps
npm run check
```

- ✅ nodemailer is 11.1.0. `--legacy-peer-deps` is required because next-auth still declares nodemailer 7 as an optional peer. `.npmrc` sets `legacy-peer-deps=true` so `npm ci` in CI and on the server succeeds.
- ✅ next 15.5.29 → 15.5.31, with `eslint-config-next` 15.5.31. The remaining audit items (postcss inside Next, prisma CLI config) are build-time tools, not reachable by visitors.

## Production server (.env on GoDaddy)
- ⬜ `NEXT_PUBLIC_SITE_URL` and `AUTH_URL` = `https://www.heyday-ventures.com`. Local `.env` stays on localhost. Production builds read `.env.production`. On GoDaddy, replace the localhost values in the Node app environment, then rebuild and redeploy so canonicals and the sitemap pick up the URL.
- ⬜ New `AUTH_SECRET` for production, different from development. It is in the git-ignored `.env.production.local`. Paste that value into the GoDaddy Node app environment. Do not commit it.
- ⬜ `DATABASE_URL`, `MEDIA_ROOT` (outside the app folder), SMTP_*, MAIL_*, reCAPTCHA keys, `NEXT_PUBLIC_GA_MEASUREMENT_ID`.
- ⬜ reCAPTCHA admin: add `heyday-ventures.com` and `www.heyday-ventures.com` to the key's domains.
- ⬜ HTTPS certificate on both apex and www; redirect one to the other.
- ⬜ After deploy: `npm run mail:test` on the server, submit each form once, check GA Realtime.
- ⬜ Change the Zoho SMTP password (it was shared in chat) and update `.env`.
- ⬜ Admin accounts: strong unique passwords; remove `ADMIN_PASSWORD` from `.env` after creating them.
- ⬜ Database backups (daily) and a copy of MEDIA_ROOT.
- ⬜ HSTS is sent with `includeSubDomains; preload`. Keep it only if every subdomain (mail, webmail, cPanel) serves HTTPS; never submit to the preload list unless that stays true.
- ⬜ Rate limits are per server process. If GoDaddy/Passenger runs several processes, limits are per process (still effective, just looser).

## Content to confirm before launch
- ⬜ Home "At a glance": 480+ projects, 2,400+ deployed systems and 99.5% fleet uptime are not verified (45 GW+ is). Confirm or replace.
- ⬜ Home "Where we exhibit": events and dates (REI Expo Sep 2026 and Intersolar India Dec 2026 are still marked upcoming but have passed), stock photos from Unsplash. Confirm the events and send real photos.
- ⬜ Client logos (13): confirm permission to show each.
- ⬜ 60 specs say "Confirm on datasheet"; 6 products have no photo (HS-RF009, HS-MTS009, TA-PT100, 3S-SMS-MB, 3S-SMS-MB-M, PR1-V).
- ⬜ PM-KUSUM kits, the SEDM/RMS link claim, Component B monitoring, Industrial IoT protocol lists (see MEMORY.md open items).
- ⬜ News articles and blog wording (dates, HS-DL launch wording).
- ⬜ Careers: are the four openings live?
- ⬜ Legal pages (Privacy, Terms, Cookies): lawyer review, including a named contact for privacy requests under India's DPDP Act.
- ⬜ Coming soon and hidden (noindex): Industries, Electrical panels, Water, Infrastructure solutions, Resource library.
