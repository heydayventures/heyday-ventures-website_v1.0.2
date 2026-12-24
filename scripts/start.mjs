// Production start for GoDaddy Node.js Hosting (and any single-server host).
// 1. Applies pending database migrations when DATABASE_URL is set
//    (skip with RUN_MIGRATIONS=false). A failure is logged, not fatal: the
//    site still serves pages and sends form emails without the database.
// 2. Starts Next.js on the platform's PORT, bound to all interfaces.
import { spawn, spawnSync } from "node:child_process";

const isWindows = process.platform === "win32";
const bin = (name) => (isWindows ? `${name}.cmd` : name);

if (process.env.DATABASE_URL && process.env.RUN_MIGRATIONS !== "false") {
  console.log("[start] Applying database migrations…");
  const migrate = spawnSync(bin("npx"), ["prisma", "migrate", "deploy"], { stdio: "inherit", shell: isWindows });
  if (migrate.status !== 0) {
    console.error("[start] Migrations failed; starting without them. Check DATABASE_URL and the runtime logs.");
  }
} else {
  console.log("[start] DATABASE_URL not set (or RUN_MIGRATIONS=false): skipping migrations.");
}

const port = process.env.PORT || "3000";
const server = spawn(bin("npx"), ["next", "start", "-H", "0.0.0.0", "-p", port], { stdio: "inherit", shell: isWindows });

for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => server.kill(signal));
}
server.on("exit", (code) => process.exit(code ?? 0));
