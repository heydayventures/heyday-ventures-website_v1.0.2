# Stack versions

**Sources:** `package.json`, `package-lock.json` (resolved versions), `prisma/schema.prisma`.
**Verified:** 2026-12-23.

| Package | Version | Used for | Official docs |
|---|---|---|---|
| next | 15.5.31 | App Router, Turbopack, route handlers | https://nextjs.org/docs |
| react / react-dom | 19.1.0 | UI | https://react.dev |
| typescript | 5.9.3 | Strict typing | https://www.typescriptlang.org/docs/ |
| tailwindcss | 4.3.5 | Utility CSS (with per-feature CSS files) | https://tailwindcss.com/docs |
| prisma / @prisma/client | 6.19.3 | ORM, migrations (MySQL) | https://www.prisma.io/docs |
| next-auth | 5.0.0-beta.32 | Admin authentication (Auth.js) | https://authjs.dev |
| @auth/prisma-adapter | 2.11.3 | Auth.js session/user storage | https://authjs.dev |
| zod | 4.6.7 | Request validation | https://zod.dev |
| framer-motion | 14.12.0 | Motion (respects reduced motion) | https://motion.dev |
| lucide-react | 1.72.0 | Icons | https://lucide.dev |
| vaul | 1.1.2 | Quote list drawer | https://vaul.emilkowal.ski |
| cmdk | 1.1.1 | Product command palette | https://cmdk.paco.me |
| ogl | 1.0.11 | WebGL viewports | https://github.com/oframe/ogl |
| @tanstack/react-table | 9.3.1 | Sensor comparison table | https://tanstack.com/table |
| bcryptjs | 3.0.3 | Admin password hashes | https://github.com/dcodeIO/bcrypt.js |
| eslint | 9.39.5 | Linting (`eslint-config-next` 15.5.31) | https://eslint.org/docs |
| tsx | 4.23.15 | Scripts and the test loader | https://tsx.is |

**Database:** MySQL (`provider = "mysql"`), Prisma `binaryTargets = ["native",
"rhel-openssl-1.0.x", "rhel-openssl-3.0.x"]` for CloudLinux.

**Runtime:** Node.js 20.x on the server and in CI (`build-artifact.yml`, `ci.yml`).

**Removed 2026-12-21 (unused):** gsap, react-resizable-panels, class-variance-authority, tw-animate-css.

**Known advisories:** see `DECISIONS.md` D-019 (fixes require Next 16 and Prisma 7).
