import { Prisma, PrismaClient } from "@prisma/client";
import { CATALOG_CATEGORIES, CATALOG_PRODUCTS } from "../src/lib/catalog";

function stageJson(value: Record<string, unknown> | null) {
  if (!value) return Prisma.JsonNull;
  return value as Prisma.InputJsonValue;
}

export async function seedProducts(prisma: PrismaClient) {
  const categoryIds = new Map<string, string>();

  for (const category of CATALOG_CATEGORIES) {
    const row = await prisma.productCategory.upsert({
      where: { slug: category.slug },
      create: {
        slug: category.slug,
        title: category.title,
        summary: category.summary,
        archetype: category.archetype,
        sortOrder: category.sortOrder,
      },
      update: {
        title: category.title,
        summary: category.summary,
        archetype: category.archetype,
        sortOrder: category.sortOrder,
      },
      select: { id: true, slug: true },
    });
    categoryIds.set(row.slug, row.id);
  }

  for (const item of CATALOG_PRODUCTS) {
    const categoryId = categoryIds.get(item.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing category ${item.categorySlug} for ${item.slug}`);
    }
    await prisma.product.upsert({
      where: { slug: item.slug },
      create: {
        slug: item.slug,
        categoryId,
        name: item.name,
        sku: item.sku,
        manufacturer: item.manufacturer,
        isInHouse: item.isInHouse,
        subDiscipline: item.subDiscipline,
        summary: item.summary,
        specs: item.specs,
        protocolBadges: item.protocolBadges,
        stages: stageJson(item.stages),
        datasheetUrl: item.datasheetUrl,
        sortOrder: item.sortOrder,
        published: item.published,
      },
      update: {
        categoryId,
        name: item.name,
        sku: item.sku,
        manufacturer: item.manufacturer,
        isInHouse: item.isInHouse,
        subDiscipline: item.subDiscipline,
        summary: item.summary,
        specs: item.specs,
        protocolBadges: item.protocolBadges,
        stages: stageJson(item.stages),
        datasheetUrl: item.datasheetUrl,
        sortOrder: item.sortOrder,
        published: item.published,
      },
    });
  }

  console.log(
    `Product catalog: ${CATALOG_CATEGORIES.length} categories, ${CATALOG_PRODUCTS.length} SKUs.`,
  );
}

function isDirectRun() {
  const entry = process.argv[1]?.replace(/\\/g, "/") ?? "";
  return entry.endsWith("prisma/seed-products.ts");
}

if (isDirectRun()) {
  const prisma = new PrismaClient();
  seedProducts(prisma)
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
