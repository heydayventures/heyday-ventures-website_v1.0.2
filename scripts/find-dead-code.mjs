/**
 * Dead-code check: lists files under src/ that no route, layout, API handler,
 * middleware or script reaches through imports. Exits 1 if any are found.
 * No dependencies: a small import scanner that understands the "@/" alias.
 *
 * Usage: npm run deadcode
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize, relative } from "node:path";

const EXTS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".css"];
const ROUTE_FILE =
  /(^|\/)(page|layout|template|loading|error|not-found|global-error|route|default|sitemap|robots|manifest|opengraph-image|twitter-image|icon|apple-icon)\.(tsx?|jsx?)$/;
const IMPORT =
  /(?:import|export)\s+(?:type\s+)?(?:[^'"]*?\sfrom\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|require\(\s*['"]([^'"]+)['"]\s*\)|@import\s+(?:url\()?['"]([^'"]+)['"]/g;

const posix = (p) => p.split("\\").join("/");

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return name === "generated" ? [] : walk(full);
    return EXTS.some((ext) => name.endsWith(ext)) ? [posix(normalize(full))] : [];
  });
}

const files = walk("src");
const known = new Set(files);

function resolve(spec, from) {
  let base;
  if (spec.startsWith("@/")) base = join("src", spec.slice(2));
  else if (spec.startsWith(".")) base = join(dirname(from), spec);
  else return null;
  base = posix(normalize(base));
  const candidates = [base, ...EXTS.map((e) => base + e), ...EXTS.map((e) => `${base}/index${e}`)];
  return candidates.find((c) => known.has(c)) ?? null;
}

function importsOf(file) {
  const text = readFileSync(file, "utf8");
  const out = [];
  for (const match of text.matchAll(IMPORT)) {
    const spec = match.slice(1).find(Boolean);
    const hit = spec && resolve(spec, file);
    if (hit) out.push(hit);
  }
  return out;
}

const roots = files.filter(
  (f) => (f.startsWith("src/app/") && ROUTE_FILE.test(f)) || /^src\/(middleware|instrumentation)\./.test(f),
);
// Scripts, seeds and tests import app code too.
for (const dir of ["scripts", "prisma", "tests"]) {
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir)) {
    if (!/\.(ts|mjs)$/.test(f)) continue;
    const file = posix(join(dir, f));
    for (const match of readFileSync(file, "utf8").matchAll(IMPORT)) {
      const spec = match.slice(1).find(Boolean);
      if (!spec) continue;
      if (spec.startsWith("@/")) {
        const hit = resolve(spec, file);
        if (hit) roots.push(hit);
      } else if (spec.includes("src/")) {
        const hit = resolve(`./${posix(relative(".", join(dir, spec)))}`, "x");
        if (hit) roots.push(hit);
      }
    }
  }
}

const seen = new Set();
const stack = [...roots];
while (stack.length > 0) {
  const file = stack.pop();
  if (seen.has(file)) continue;
  seen.add(file);
  stack.push(...importsOf(file));
}

const dead = files.filter((f) => !seen.has(f) && !f.endsWith(".d.ts"));
if (dead.length === 0) {
  console.log(`Dead-code check: ${files.length} files, none unreferenced.`);
} else {
  console.error(`Dead-code check: ${dead.length} unreferenced file(s):`);
  for (const f of dead) console.error(`  ${f}`);
  process.exit(1);
}
