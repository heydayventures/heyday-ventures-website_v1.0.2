# Deploy on GoDaddy Node.js Hosting (GitHub)

GoDaddy Node.js Hosting pulls this repository from GitHub, runs `npm install`,
`npm run build`, then `npm start`, on Node.js 22. Every push to the chosen
branch can be pulled and redeployed.

## What the repo already does for the platform

| Need | How |
|---|---|
| Build | `npm run build` = `prisma generate && next build` (webpack; Turbopack builds hang there) |
| Start | `npm start` = `node scripts/start.mjs`: applies DB migrations if `DATABASE_URL` is set, then `next start -H 0.0.0.0 -p $PORT` |
| Lint during build | Skipped (`eslint.ignoreDuringBuilds`); CI runs lint, types and tests |
| Public settings | `.env.production` (committed, no secrets) |
| npm peer conflict | `.npmrc` sets `legacy-peer-deps=true` |

## Secrets to add in the GoDaddy app (Settings > Secrets)

Never commit these. Copy the values from your local `.env` / `.env.production.local`.

| Name | Value |
|---|---|
| `AUTH_SECRET` | the production secret from `.env.production.local` |
| `AUTH_URL` | the preview URL first, then `https://www.heyday-ventures.com` once the domain is connected |
| `RECAPTCHA_SECRET_KEY` | reCAPTCHA secret |
| `SMTP_USER` | `notification@sun-scada.com` |
| `SMTP_PASS` | Zoho app password |
| `DATABASE_URL` | only when a database is set up (see below) |
| `MEDIA_ROOT` | `public/assets/uploads` (the only folder kept between deploys) |

`NEXT_PUBLIC_*` values are baked in at build time from `.env.production`.

## Database

The site works without a database (forms are emailed). For the admin panel and
saved enquiries, create the GoDaddy managed MySQL database, put its connection
string in `DATABASE_URL`, redeploy (migrations run on start), then create the
first admin user.

## After every change

Push to GitHub, then **Pull from GitHub** in the app (or it redeploys
automatically if auto-deploy is on). Check the preview URL, then **Publish**.
