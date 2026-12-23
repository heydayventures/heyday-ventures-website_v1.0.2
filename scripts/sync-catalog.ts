/**
 * Bring the database catalog in line with src/lib/catalog.ts without
 * overwriting admin edits (unlike `npm run db:seed-products`):
 *
 * - categories: title, summary and order follow the static catalog;
 * - products missing from the database are created (the December 2026
 *   brochure additions: RaZON+, HS-RF010, HS-MTS0012, HS-ATHB009, HS-DUST,
 *   HS-UAN009, HS-AN009, HS-DL Edge / X / Lite);
 * - the products listed in REWRITE get name, SKU, maker, summary and specs
 *   from the static catalog (the PV Analyzer and Solar Forecasting, now Heyday
 *   instruments, and SUN-CMS / SUN-EMS);
 * - products whose names changed (RENAME) get the new name and SKU only;
 * - discontinued products (DISCONTINUED_PRODUCT_SLUGS) are unpublished, not
 *   deleted, so old quote requests still resolve;
 * - every other existing product is left as it is.
 *
 * Usage:
 *   npx tsx scripts/sync-catalog.ts           # dry run, lists the changes
 *   npx tsx scripts/sync-catalog.ts --apply   # writes them
 */
import { Prisma, PrismaClient } from "@prisma/client";
import { CATALOG_CATEGORIES, CATALOG_PRODUCTS, type CatalogProduct } from "../src/lib/catalog";
import { DISCONTINUED_PRODUCT_SLUGS } from "../src/lib/product-visibility";

const REWRITE = new Set(["pv-analyzer", "sky-forecast", "cms", "ems"]);
/** Renamed in December 2026: name and SKU follow the static catalog, the rest keeps admin edits. */
const RENAME = new Set(["hs-dl-330", "hs-dl-370-pro", "hs-dl-370-pro-analog"]);
const prisma = new PrismaClient();

function fields(item: CatalogProduct, categoryId: string) {
  return {
    categoryId,
    name: item.name,
    sku: item.sku,
    manufacturer: item.manufacturer,
    isInHouse: item.isInHouse,
    subDiscipline: item.subDiscipline,
    summary: item.summary,
    specs: item.specs,
    protocolBadges: item.protocolBadges,
    stages: item.stages ? (item.stages as Prisma.InputJsonValue) : Prisma.JsonNull,
    sortOrder: item.sortOrder,
  };
}

async function main() {
  const apply = process.argv.includes("--apply");
  const categoryIds = new Map<string, string>();

  for (const category of CATALOG_CATEGORIES) {
    const current = await prisma.productCategory.findUnique({ where: { slug: category.slug } });
    const data = { title: category.title, summary: category.summary, sortOrder: category.sortOrder };
    if (!current) {
      console.log(`+ category ${category.slug}: ${apply ? "creating" : "would create"}`);
      if (apply) {
        const row = await prisma.productCategory.create({
          data: { slug: category.slug, archetype: category.archetype, ...data },
        });
        categoryIds.set(category.slug, row.id);
      }
      continue;
    }
    categoryIds.set(category.slug, current.id);
    if (current.title !== data.title || current.summary !== data.summary || current.sortOrder !== data.sortOrder) {
      console.log(`~ category ${category.slug}: "${current.title}" -> "${data.title}"`);
      if (apply) await prisma.productCategory.update({ where: { slug: category.slug }, data });
    }
  }

  for (const item of CATALOG_PRODUCTS) {
    const categoryId = categoryIds.get(item.categorySlug);
    const current = await prisma.product.findUnique({ where: { slug: item.slug }, select: { name: true } });
    if (!current) {
      console.log(`+ ${item.slug} (${item.name}): ${apply ? "creating" : "would create"}`);
      if (apply && categoryId) {
        await prisma.product.create({
          data: { slug: item.slug, ...fields(item, categoryId), datasheetUrl: null, published: item.published },
        });
      }
    } else if (REWRITE.has(item.slug)) {
      console.log(`~ ${item.slug}: ${apply ? "updating" : "would update"} "${current.name}" from the static catalog`);
      if (apply && categoryId) await prisma.product.update({ where: { slug: item.slug }, data: fields(item, categoryId) });
    } else if (RENAME.has(item.slug) && current.name !== item.name) {
      console.log(`~ ${item.slug}: ${apply ? "renaming" : "would rename"} "${current.name}" -> "${item.name}"`);
      if (apply) await prisma.product.update({ where: { slug: item.slug }, data: { name: item.name, sku: item.sku } });
    }
  }

  for (const slug of DISCONTINUED_PRODUCT_SLUGS) {
    const current = await prisma.product.findUnique({ where: { slug }, select: { published: true } });
    if (current?.published) {
      console.log(`- ${slug}: ${apply ? "unpublishing" : "would unpublish"} (no longer supplied)`);
      if (apply) await prisma.product.update({ where: { slug }, data: { published: false } });
    }
  }

  console.log(apply ? "Done." : "Dry run only. Re-run with --apply to write the changes.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
