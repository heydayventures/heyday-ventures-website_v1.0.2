import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { CategoryGrid, CategoryHeader, type CategoryItem } from "@/components/marketing/catalog/CategoryGrid";
import { silhouetteFor } from "@/components/marketing/catalog/ProductArt";
import { JsonLd } from "@/components/marketing/JsonLd";
import { catalogProductHref, isConfirmedSpec, sensorDisciplineHref } from "@/lib/catalog";
import { getCatalogCategory } from "@/lib/catalog-server";
import { productImage } from "@/lib/product-images";
import { getSiteUrl } from "@/lib/site";
import { WMS_MEASUREMENTS } from "@/lib/wms-measurements";
import "@/components/marketing/catalog/Catalog.css";
import "@/components/marketing/catalog/pdp/pdp.css";

/** The maker name Heysense products carry in the catalog. */
const BRAND = "Heysense";

export const metadata: Metadata = buildMetadata({
  title: "Heysense sensors for solar power plant weather stations",
  description:
    "Heysense is Heyday Ventures' in-house sensor range for solar power plants: anemometers, rain gauges, module and ambient temperature, humidity and pressure sensors and soiling stations.",
  path: "/products/heysense",
});

/** Order of the measurement sections on this page (owner, December 2026). */
const HEYSENSE_ORDER = ["module-temp", "ambient-temp", "wind", "soiling", "rain"] as const;

export default async function HeysensePage() {
  const station = await getCatalogCategory("weather-monitoring-station");
  const products = (station?.products ?? []).filter((product) => product.published && product.manufacturer === BRAND);

  // One section per measurement, in the owner's order for the Heysense range,
  // so buyers find a sensor by what it measures.
  const groups = HEYSENSE_ORDER.flatMap((id) => WMS_MEASUREMENTS.filter((measurement) => measurement.id === id)).map((measurement) => ({
    measurement,
    items: products
      .filter((product) => product.subDiscipline === measurement.id)
      .map<CategoryItem>((product) => ({
        slug: product.slug,
        sku: product.sku,
        href: catalogProductHref(product),
        name: product.name,
        kicker: measurement.label,
        summary: product.summary,
        facts: Object.entries(product.specs)
          .filter(([, value]) => isConfirmedSpec(value) && !/^not applicable$/i.test(value))
          .slice(0, 3)
          .map(([label, value]) => ({ label, value })),
        image: productImage(product.slug),
        drawing: silhouetteFor(product.subDiscipline, product.categorySlug),
        cta: "See full specs",
      })),
  })).filter((group) => group.items.length > 0);

  const base = getSiteUrl();

  return (
    <div className="pdp">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Heysense sensors",
          url: `${base}/products/heysense`,
          about: { "@type": "Brand", name: BRAND },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: products.map((product, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: `${base}${catalogProductHref(product)}`,
              name: product.name,
            })),
          },
        }}
      />
      <CategoryHeader
        crumbs={[
          { label: "Products", href: "/products" },
          { label: "Heysense", href: "/products/heysense" },
        ]}
        kicker="Heyday in-house brand"
        title="Heysense sensors"
        summary="Heysense is Heyday Ventures' own range of weather and environmental sensors for solar power plants. They measure wind, rain, module and ambient temperature, humidity, pressure and soiling, and connect to HS-DL loggers and SUN-SCADA like the rest of the station."
      />
      <div className="site-shell pdp-body">
        {groups.map(({ measurement, items }) => (
          <section key={measurement.id} className="pdp-section hs-group" aria-labelledby={`hs-${measurement.id}`}>
            <div className="hs-group__head">
              <h2 id={`hs-${measurement.id}`} className="pdp-h2">
                {measurement.name}
              </h2>
              <Link href={sensorDisciplineHref(measurement.id)} className="hs-group__more">
                Compare with other makers
                <ArrowRight size={15} aria-hidden />
              </Link>
            </div>
            <p className="pdp-lead">{measurement.onSite}</p>
            <CategoryGrid items={items} headingLevel={3} />
          </section>
        ))}
        {groups.length === 0 ? (
          <p className="catalog-empty">Heysense sensors will appear here once they are published.</p>
        ) : null}
      </div>
    </div>
  );
}
