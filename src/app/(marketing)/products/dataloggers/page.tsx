import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { CategoryGrid, CategoryHeader, type CategoryItem } from "@/components/marketing/catalog/CategoryGrid";
import { LoggerHelper } from "@/components/marketing/catalog/LoggerHelper";
import { isConfirmedSpec } from "@/lib/catalog";
import { getCatalogCategory } from "@/lib/catalog-server";
import { productImage } from "@/lib/product-images";
import "@/components/marketing/catalog/Catalog.css";
import "@/components/marketing/catalog/pdp/pdp.css";

const ORDER = ["hs-dl-330", "hs-dl-370-pro", "hs-dl-370-pro-analog"];

export async function generateMetadata(): Promise<Metadata> {
  const category = await getCatalogCategory("dataloggers");
  return {
    title: category?.title ?? "Dataloggers",
    description: category?.summary,
    alternates: { canonical: "/products/dataloggers" },
  };
}

export default async function DataloggersPage({
  searchParams,
}: {
  searchParams: Promise<{ model?: string }>;
}) {
  const { model } = await searchParams;
  // Old ?model= links move to the model's own page.
  if (model && /^[a-z0-9-]+$/.test(model)) permanentRedirect(`/products/dataloggers/${model}`);

  const category = await getCatalogCategory("dataloggers");
  const products = [...(category?.products ?? [])]
    .filter((product) => product.published)
    .sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));

  const items: CategoryItem[] = products.map((product) => ({
    slug: product.slug,
    sku: product.sku,
    href: `/products/dataloggers/${product.slug}`,
    name: product.name,
    kicker: product.isInHouse ? "Heyday in-house" : product.manufacturer,
    summary: product.summary,
    facts: Object.entries(product.specs)
      .filter(([, value]) => isConfirmedSpec(value))
      .slice(0, 4)
      .map(([label, value]) => ({ label, value })),
    image: productImage(product.slug),
    drawing: "logger",
    cta: "See full specs",
  }));

  return (
    <div className="pdp">
      <CategoryHeader
        crumbs={[
          { label: "Products", href: "/products" },
          { label: "Dataloggers", href: "/products/dataloggers" },
        ]}
        kicker="Dataloggers"
        title={category?.title ?? "Dataloggers"}
        summary={
          category?.summary ??
          "In-house Heyday loggers for isolated RS-485, analog inputs and store-and-forward."
        }
      />
      <div className="site-shell pdp-body">
        <CategoryGrid items={items} />
        <div className="cat-helper">
          <LoggerHelper />
        </div>
      </div>
    </div>
  );
}
