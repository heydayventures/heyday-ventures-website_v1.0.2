/**
 * Unpublish database products that are no longer in the static catalog
 * (src/lib/catalog.ts), such as the two reference cells (HS-SR009,
 * Si-RS485TC-T-MB) removed from the site in December 2026.
 *
 * Only flips `published` to false: nothing is deleted, and specs or
 * datasheet links edited in the admin panel are left untouched (unlike
 * `npm run db:seed-products`, which overwrites them).
 *
 * Usage:
 *   npx tsx scripts/unpublish-retired-products.ts           # dry run, lists what would change
 *   npx tsx scripts/unpublish-retired-products.ts --apply   # writes the change
 */
import { PrismaClient } from "@prisma/client";
import { CATALOG_PRODUCTS } from "../src/lib/catalog";

const prisma = new PrismaClient();

async function main() {
  const apply = process.argv.includes("--apply");
  const keep = new Set(CATALOG_PRODUCTS.map((product) => product.slug));
  const live = await prisma.product.findMany({
    where: { published: true },
    select: { slug: true, name: true },
    orderBy: { slug: "asc" },
  });
  const retired = live.filter((product) => !keep.has(product.slug));

  if (retired.length === 0) {
    console.log("Nothing to unpublish: every published product is in the catalog.");
    return;
  }
  console.log(`${apply ? "Unpublishing" : "Would unpublish"} ${retired.length} product(s):`);
  for (const product of retired) console.log(`  - ${product.slug} (${product.name})`);

  if (!apply) {
    console.log("Dry run only. Re-run with --apply to write the change.");
    return;
  }
  const result = await prisma.product.updateMany({
    where: { slug: { in: retired.map((product) => product.slug) } },
    data: { published: false },
  });
  console.log(`Done: ${result.count} product(s) unpublished.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
