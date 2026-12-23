import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CategoryGrid, CategoryHeader, type CategoryItem } from "@/components/marketing/catalog/CategoryGrid";
import { silhouetteFor } from "@/components/marketing/catalog/ProductArt";
import { catalogProductHref, isConfirmedSpec } from "@/lib/catalog";
import { getCatalogCategory } from "@/lib/catalog-server";
import { INSTRUMENT_CONTENT } from "@/lib/instrument-content";
import { productImage } from "@/lib/product-images";
import "@/components/marketing/catalog/Catalog.css";
import "@/components/marketing/catalog/pdp/pdp.css";

export const metadata: Metadata = buildMetadata({
  title: "PV analyzer and sky imager for solar power plants",
  description:
    "Heyday PV Analyzer for I-V curve tracing of modules and strings, and Solar Forecasting with an all-sky imager for cloud monitoring and solar forecasting. Supplied and supported across India.",
  path: "/products/field-instruments",
});

export default async function FieldInstrumentsPage() {
  const category = await getCatalogCategory("partner-instruments");
  const products = (category?.products ?? []).filter((product) => product.published);
  const items: CategoryItem[] = products.map((product) => ({
    slug: product.slug,
    sku: product.sku,
    href: catalogProductHref(product),
    name: product.name,
    kicker: INSTRUMENT_CONTENT[product.slug]?.kind ?? "Field instrument",
    summary: product.summary,
    facts: Object.entries(product.specs)
      .filter(([, value]) => isConfirmedSpec(value))
      .slice(0, 3)
      .map(([label, value]) => ({ label, value })),
    image: productImage(product.slug),
    drawing: silhouetteFor(product.subDiscipline, product.categorySlug),
    cta: "See full specs",
  }));

  return (
    <div className="pdp">
      <CategoryHeader
        crumbs={[
          { label: "Products", href: "/products" },
          { label: "Field instruments", href: "/products/field-instruments" },
        ]}
        kicker="Field instruments"
        title="PV analyzer and sky monitoring"
        summary="Test modules and strings with a portable I-V curve tracer, and watch the sky over your plant with an all-sky imager that feeds solar forecasts."
      />
      <div className="site-shell pdp-body">
        <CategoryGrid items={items} />
      </div>
    </div>
  );
}
