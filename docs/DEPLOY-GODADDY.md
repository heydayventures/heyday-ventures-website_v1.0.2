# GoDaddy cPanel Node Deploy (512MB RAM)

**Never run `next build` on GoDaddy.** Compilation will OOM on 512MB.

## 1. Build on a capable machine (local or CI)

```bash
npm ci
npx prisma generate
npm run build
```

Confirm `next.config.ts` has `images: { unoptimized: true }`.

## 2. Create the media directory once (outside the app)

On the server, next to the Node app root:

```bash
mkdir -p ~/heyday_media_uploads
# Ensure the Node app user can read/write this folder
```

Do **not** put CMS uploads inside `public/`. Redeploys must never delete `~/heyday_media_uploads`.

## 3. Upload these artifacts only

From your local/CI build, sync to the cPanel Node application root:

| Include | Notes |
|---|---|
| `.next/` | Production build output |
| `public/` | Brand/static only — **do not wipe** sibling media folder |
| `prisma/` | schema + migrations |
| `package.json` | and lockfile |
| `next.config.ts` | required at runtime |
| `.npmrc` | `legacy-peer-deps=true`, required for `npm install` on the server |
| `.env.production` | public site URL baked into canonicals and the sitemap |
| `src/` optional | only if you prefer source on server; not required for `next start` if `.next` is complete |

**Do not upload** `node_modules` from Windows if the server is Linux — install on the server.

**Do not upload** `.media_uploads` over production media.

## 4. Server commands (cPanel Node.js App)

```bash
npm install --omit=dev
npx prisma generate
npx prisma migrate deploy
npm run start
```

cPanel → Setup Node.js App:

- Application root = project directory
- Application startup file / script = `npm run start` (or `node_modules/next/dist/bin/next start`)
- Node version = 20.x preferred

## 5. Required environment variables

```env
AUTH_URL=https://www.heyday-ventures.com
NEXT_PUBLIC_SITE_URL=https://www.heyday-ventures.com
AUTH_SECRET=long-random-string
# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
# Use a new value on the server. Do not reuse the development AUTH_SECRET.
AUTH_TRUST_HOST=true
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=...
RECAPTCHA_SECRET_KEY=...
RECAPTCHA_MIN_SCORE=0.5
DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/DB_NAME?connection_limit=3"
MEDIA_ROOT=/home/USER/heyday_media_uploads
```

Create the first admin after migrate:

```bash
npx tsx scripts/create-admin.ts admin@heydayventures.com 'StrongPasswordHere'
```

reCAPTCHA v3 keys: https://www.google.com/recaptcha/admin (domains: your production host + localhost for testing)

## 6. Prisma CloudLinux note

`schema.prisma` already includes:

```prisma
binaryTargets = ["native", "rhel-openssl-1.0.x", "rhel-openssl-3.0.x"]
```

Running `npx prisma generate` on the server pulls the RHEL engines compatible with CloudLinux/GLIBC.

## 7. Smoke after deploy

1. `GET /api/health` → `{ ok: true, database: "up" }`
2. Public `/` loads
3. `/admin/login` → email/password sign-in (company domain)
4. Edit page → Preview draft → Publish
5. Upload media → `/api/uploads/...` serves file
6. Redeploy app without deleting `MEDIA_ROOT` → old images still work

## Forbidden on GoDaddy

- `npm run build` / `next build`
- Storing CMS media in `public/uploads`
- Relying on `sharp` image optimization
- Omitting `AUTH_TRUST_HOST=true` (Passenger reverse proxy)
- Skipping reCAPTCHA keys in production
