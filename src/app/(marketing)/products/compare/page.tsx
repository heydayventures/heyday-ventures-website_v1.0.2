import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import Link from "next/link";
import { ScrollRow } from "@/components/ScrollRow";
import { Breadcrumbs } from "@/components/marketing/catalog/Breadcrumbs";
import { AddToBomButton } from "@/components/marketing/catalog/AddToBomButton";
import { DatasheetAction } from "@/components/marketing/catalog/pdp/ProductActions";
import { specGroups } from "@/components/marketing/catalog/pdp/specs";
import { catalogProductHref, DISCIPLINE_LABEL, type CatalogProduct } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog-server";
import "@/components/marketing/catalog/Catalog.css";
import "@/components/marketing/catalog/pdp/pdp.css";

export const metadata: Metadata = buildMetadata({
  title: "Compare products",
  description: "Side-by-side specifications for up to three Heyday catalog products.",
  path: "/products/compare",
  noindex: true,
});

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ items?: string }>;
}) {
  const { items = "" } = await searchParams;
  const slugs = [...new Set(items.split(",").map((slug) => slug.trim()).filter(Boolean))].slice(0, 3);
  const catalog = await getCatalog();
  const all = catalog.categories.flatMap((category) => category.products);
  const products = slugs
    .map((slug) => all.find((product) => product.slug === slug))
    .filter((product): product is CatalogProduct => Boolean(product));

  // One row per spec label that any of the products publishes, in group order.
  const tables = products.map((product) => {
    const map = new Map<string, string>();
    for (const group of specGroups(product)) for (const row of group.rows) map.set(row.label, row.value);
    return map;
  });
  const labels: string[] = [];
  for (const table of tables) for (const label of table.keys()) if (!labels.includes(label)) labels.push(label);
  // A row is worth showing if the values differ, or the buyer needs it anyway.
  const differs = (label: string) => new Set(tables.map((table) => table.get(label) ?? "")).size > 1;

  return (
    <div className="pdp">
      <Breadcrumbs
        className="site-shell pt-24 sm:pt-28"
        items={[
          { label: "Products", href: "/products" },
          { label: "Compare", href: `/products/compare?items=${slugs.join(",")}` },
        ]}
      />
      <section className="site-shell pdp-compare">
        <h1 className="pdp-title">Compare products</h1>
        {products.length < 2 ? (
          <p className="pdp-lead">
            Pick at least two products with the Compare checkbox on a product card or page.{" "}
            <Link href="/products">Browse the catalog</Link>
          </p>
        ) : (
          <>
            <p className="pdp-lead">Rows where the products differ are highlighted.</p>
            <ScrollRow className="pdp-compare__wrap" rowClassName="scroll-row--plain">
              <table className="pdp-compare__table">
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="sr-only">Specification</span>
                    </th>
                    {products.map((product) => (
                      <th key={product.slug} scope="col">
                        <span className="pdp-compare__oem">
                          {product.manufacturer} · {DISCIPLINE_LABEL[product.subDiscipline] ?? product.subDiscipline}
                        </span>
                        <Link href={catalogProductHref(product)}>{product.name}</Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {labels.map((label) => (
                    <tr key={label} className={differs(label) ? "is-diff" : undefined}>
                      <th scope="row">{label}</th>
                      {tables.map((table, i) => (
                        <td key={products[i].slug}>
                          {table.get(label) ?? <span className="pdp-compare__none">Not published yet</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">Get it</th>
                    {products.map((product) => (
                      <td key={product.slug}>
                        <div className="pdp-compare__actions">
                          <AddToBomButton productId={product.slug} sku={product.sku} name={product.name} />
                          <DatasheetAction name={product.name} datasheetUrl={product.datasheetUrl} compact />
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </ScrollRow>
          </>
        )}
      </section>
    </div>
  );
}
