import type { Metadata } from "next";
import { CategoryHeader } from "@/components/marketing/catalog/CategoryGrid";
import { ProductsGrid, type GridFilter, type GridItem } from "@/components/marketing/catalog/ProductsGrid";
import { silhouetteFor } from "@/components/marketing/catalog/ProductArt";
import { SignalChain } from "@/components/marketing/catalog/SignalChain";
import { JsonLd } from "@/components/marketing/JsonLd";
import { catalogProductHref, isConfirmedSpec, type CatalogProduct } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog-server";
import { productImage } from "@/lib/product-images";
import { buildMetadata } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site";
import { WMS_MEASUREMENTS } from "@/lib/wms-measurements";
import "@/components/marketing/catalog/Catalog.css";
import "@/components/marketing/catalog/pdp/pdp.css";
import "@/components/marketing/catalog/ProductsGrid.css";

export const metadata: Metadata = buildMetadata({
  title: "Solar monitoring products",
  description:
    "All Heyday Ventures products: solar weather sensors and pyranometers, HS-DL dataloggers and gateways, SUN-SCADA, SUN-CMS and SUN-EMS software, a PV analyzer and a sky imager.",
  path: "/products",
});

/** Catalog category → grid filter, in display order. */
const GROUP_OF: Record<string, { id: Exclude<GridFilter, "all">; label: string }> = {
  "weather-monitoring-station": { id: "weather", label: "Weather sensor" },
  dataloggers: { id: "dataloggers", label: "Datalogger" },
  software: { id: "software", label: "Software" },
  "partner-instruments": { id: "instruments", label: "Field instrument" },
};
const ORDER = Object.keys(GROUP_OF);
const FILTER_IDS: readonly GridFilter[] = ["all", "weather", "dataloggers", "software", "instruments"];

function toItem(product: CatalogProduct): GridItem | null {
  const group = GROUP_OF[product.categorySlug];
  if (!group) return null;
  const measurement = WMS_MEASUREMENTS.find((m) => m.id === product.subDiscipline);
  return {
    slug: product.slug,
    href: catalogProductHref(product),
    name: product.name,
    sku: product.sku,
    manufacturer: product.manufacturer,
    group: group.id,
    groupLabel: group.label,
    measure: group.id === "weather" && measurement ? { id: measurement.id, label: measurement.label } : undefined,
    summary: product.summary,
    specs: Object.entries(product.specs)
      .filter(([label, value]) => label !== "Make" && label !== "Model" && isConfirmedSpec(value) && value.length <= 60)
      .slice(0, 3)
      .map(([label, value]) => ({ label, value })),
    badges: product.protocolBadges.slice(0, 4),
    image: productImage(product.slug),
    drawing: silhouetteFor(product.subDiscipline, product.categorySlug),
  };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; measure?: string; category?: string }>;
}) {
  const query = await searchParams;
  const catalog = await getCatalog();
  const items = [...catalog.categories]
    .sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug))
    .flatMap((category) => category.products.filter((p) => p.published).map(toItem))
    .filter((item): item is GridItem => item !== null);

  // ?filter=weather, or an old ?category=<slug> link.
  const legacy = query.category ? GROUP_OF[query.category]?.id : undefined;
  // "partners" was this filter's id before the field instruments became Heyday products.
  const filter = query.filter === "partners" ? "instruments" : query.filter;
  const requested = (filter ?? legacy ?? "all") as GridFilter;
  const initialFilter = FILTER_IDS.includes(requested) ? requested : "all";
  const initialMeasure =
    initialFilter === "weather" && items.some((item) => item.measure?.id === query.measure) ? query.measure ?? null : null;

  const site = getSiteUrl();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Heyday Ventures products",
          url: `${site}/products`,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: items.length,
            itemListElement: items.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: `${site}${item.href}`,
              name: item.name,
            })),
          },
        }}
      />
      <CategoryHeader
        crumbs={[{ label: "Products", href: "/products" }]}
        kicker="Full catalogue"
        title="Solar monitoring products"
        summary="Weather sensors for the station mast, Heyday dataloggers and gateways, plant and fleet software, and field instruments for PV testing and sky monitoring. Filter by type, open any product for full specifications, and add it to your quote list."
      />
      <div className="site-shell pb-16">
        <div className="catalog-howto pg-chain">
          <SignalChain
            kicker="One connected stack"
            title="From the roof to the fleet desk"
            summary="A reading travels from a sensor on the mast, through a Heyday logger, to plant and fleet software. Each step links to its products."
          />
        </div>

        <ProductsGrid items={items} initialFilter={initialFilter} initialMeasure={initialMeasure} />
      </div>
    </>
  );
}
