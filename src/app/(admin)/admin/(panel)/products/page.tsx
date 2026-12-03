import Link from "next/link";
import { ProductSpecsForm } from "@/components/admin/ProductSpecsForm";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = { title: "Products · Admin" };

type ProductRow = {
  slug: string;
  sku: string;
  name: string;
  datasheetUrl: string | null;
  categoryTitle: string;
  specs: Record<string, string>;
  protocolBadges: string[];
};

function asRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const specs: Record<string, string> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === "string") specs[key] = entry;
  }
  return specs;
}

function asBadges(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is string => typeof entry === "string");
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  let products: ProductRow[] = [];
  let unavailable = false;

  try {
    const rows = await prisma.product.findMany({
      orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
      select: {
        slug: true,
        sku: true,
        name: true,
        specs: true,
        protocolBadges: true,
        datasheetUrl: true,
        category: { select: { title: true } },
      },
    });
    products = rows.map((row) => ({
      slug: row.slug,
      sku: row.sku,
      name: row.name,
      datasheetUrl: row.datasheetUrl,
      categoryTitle: row.category.title,
      specs: asRecord(row.specs),
      protocolBadges: asBadges(row.protocolBadges),
    }));
  } catch {
    unavailable = true;
  }

  const selected = query.slug ? products.find((item) => item.slug === query.slug) : products[0];

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-2xl font-semibold">Products</h1>
      <p className="mt-2 text-sm text-text-muted">
        Edit specs, protocol badges and the datasheet link for one SKU at a time.
      </p>
      {query.saved === "1" && selected ? (
        <p className="mt-4 text-sm text-accent">Saved {selected.sku}.</p>
      ) : null}
      {query.error ? <p className="mt-4 text-sm text-accent">{query.error}</p> : null}
      {unavailable ? (
        <p className="mt-6 text-sm text-text-muted">
          The catalog tables are not available. Apply the product catalog migration and run npm run
          db:seed-products once MySQL is up.
        </p>
      ) : null}
      {!unavailable && products.length === 0 ? (
        <p className="mt-6 text-sm text-text-muted">
          No catalog rows yet. Run npm run db:seed-products after the migration is applied.
        </p>
      ) : null}
      {products.length > 0 ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <ul className="max-h-[70vh] space-y-1 overflow-auto rounded-lg border border-border bg-surface/70 p-2">
            {products.map((product) => {
              const on = product.slug === selected?.slug;
              return (
                <li key={product.slug}>
                  <Link
                    href={`/admin/products?slug=${encodeURIComponent(product.slug)}`}
                    className={on ? "block rounded-md bg-accent/15 px-3 py-2" : "block rounded-md px-3 py-2 hover:bg-bg"}
                    aria-current={on ? "true" : undefined}
                  >
                    <span className="block font-mono text-xs text-accent">{product.sku}</span>
                    <span className="block text-sm text-text">{product.name}</span>
                    <span className="block text-xs text-text-muted">{product.categoryTitle}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {selected ? (
            <ProductSpecsForm
              slug={selected.slug}
              sku={selected.sku}
              name={selected.name}
              specs={selected.specs}
              protocolBadges={selected.protocolBadges}
              datasheetUrl={selected.datasheetUrl}
            />
          ) : (
            <p className="text-sm text-text-muted">That SKU is not in the catalog.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
