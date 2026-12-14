/**
 * Copy the partner devices (E-1500 PV Analyzer, Sky InSight) from the static
 * catalog (src/lib/catalog.ts) into the database: name, SKU, summary and specs.
 *
 * Touches only those two products, unlike `npm run db:seed-products`, which
 * overwrites every product and any admin edits.
 *
 * Usage:
 *   npx tsx scripts/sync-partner-devices.ts           # dry run, shows the changes
 *   npx tsx scripts/sync-partner-devices.ts --apply   # writes them
 */
import { PrismaClient } from "@prisma/client";
import { CATALOG_PRODUCTS } from "../src/lib/catalog";

const SLUGS = ["pv-analyzer", "sky-forecast"];
const prisma = new PrismaClient();

async function main() {
  const apply = process.argv.includes("--apply");
  for (const slug of SLUGS) {
    const next = CATALOG_PRODUCTS.find((product) => product.slug === slug);
    if (!next) throw new Error(`${slug} is missing from src/lib/catalog.ts`);
    const current = await prisma.product.findUnique({
      where: { slug },
      select: { name: true, sku: true, summary: true, specs: true },
    });
    if (!current) {
      console.log(`- ${slug}: not in the database (run npm run db:seed-products first). Skipped.`);
      continue;
    }
    console.log(`- ${slug}: ${apply ? "updating" : "would update"} name, SKU, summary and ${Object.keys(next.specs).length} specs`);
    console.log(`    summary: ${current.summary}\n          -> ${next.summary}`);
    if (apply) {
      await prisma.product.update({
        where: { slug },
        data: { name: next.name, sku: next.sku, summary: next.summary, specs: next.specs },
      });
    }
  }
  if (!apply) console.log("Dry run only. Re-run with --apply to write the changes.");
  else console.log("Done.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
