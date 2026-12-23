/**
 * Runs every tests/**\/*.test.ts file with Node's built-in test runner and
 * the tsx loader (resolves the "@/" path alias). No extra test framework.
 * Works the same on Windows, macOS and Linux shells.
 */
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

function find(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return find(full);
    return name.endsWith(".test.ts") ? [full] : [];
  });
}

const files = find("tests");
if (files.length === 0) {
  console.error("No tests found under tests/.");
  process.exit(1);
}
const result = spawnSync(process.execPath, ["--import", "tsx", "--test", ...files], { stdio: "inherit" });
process.exit(result.status ?? 1);
