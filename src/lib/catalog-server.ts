import { prisma } from "@/lib/prisma";
import { staticCatalog, type CatalogProduct } from "@/lib/catalog";
import { datasheetUrlFor } from "@/lib/datasheets";
import { isHiddenProduct } from "@/lib/product-visibility";

function asRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, string> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === "string") out[key] = entry;
  }
  return out;
}

function asBadges(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is string => typeof entry === "string");
}

function asStages(value: unknown): CatalogProduct["stages"] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export async function getCatalog() {
  try {
    const rows = await prisma.productCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        products: {
          where: { published: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    });
    if (rows.length === 0) return staticCatalog();
    return {
      categories: rows.map((category) => ({
        slug: category.slug,
        title: category.title,
        summary: category.summary,
        archetype: category.archetype,
        sortOrder: category.sortOrder,
        products: category.products.filter((item) => !isHiddenProduct(item.slug)).map((item) => ({
          slug: item.slug,
          categorySlug: category.slug,
          name: item.name,
          sku: item.sku,
          manufacturer: item.manufacturer,
          isInHouse: item.isInHouse,
          subDiscipline: item.subDiscipline,
          summary: item.summary,
          specs: asRecord(item.specs),
          protocolBadges: asBadges(item.protocolBadges),
          stages: asStages(item.stages),
          // A URL set in the admin panel wins; otherwise the hosted PDF (lib/datasheets.ts).
          datasheetUrl: item.datasheetUrl || datasheetUrlFor(item.slug),
          sortOrder: item.sortOrder,
          published: item.published,
        })),
      })),
    };
  } catch {
    return staticCatalog();
  }
}

/** One category with its published products (database first, static fallback). */
export async function getCatalogCategory(slug: string) {
  const catalog = await getCatalog();
  return (
    catalog.categories.find((category) => category.slug === slug) ??
    staticCatalog().categories.find((category) => category.slug === slug) ??
    null
  );
}

/** One published product by slug, with the category it belongs to. */
export async function getCatalogProduct(slug: string) {
  const catalog = await getCatalog();
  for (const category of catalog.categories) {
    const product = category.products.find((item) => item.slug === slug);
    if (product) return { product, category };
  }
  return null;
}
