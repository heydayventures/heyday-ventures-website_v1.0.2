import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { notFound, permanentRedirect } from "next/navigation";
import { InstrumentPdp } from "@/components/marketing/catalog/InstrumentPdp";
import { productImage } from "@/lib/product-images";
import { SoftwareStage } from "@/components/marketing/catalog/SoftwareStage";
import { WeatherStation } from "@/components/marketing/catalog/WeatherStation";
import { sensorDisciplineHref, staticCatalog, type CatalogCategory, type CatalogProduct } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog-server";
import { isHiddenProduct } from "@/lib/product-visibility";
import "@/components/marketing/catalog/Catalog.css";
import "@/components/marketing/catalog/pdp/pdp.css";

/** Products with their own page here; hidden ones (product-visibility.ts) return 404. */
const PRODUCT_PAGES = new Set(
  ["sun-scada", "cms", "ems", "bess", "pv-analyzer", "sky-forecast", "mobile-apps"].filter(
    (slug) => !isHiddenProduct(slug),
  ),
);

const WMS_DISCIPLINES = new Set([
  "pyranometer",
  "dhi",
  "dni",
  "cloud-cover",
  "rain",
  "module-temp",
  "ambient-temp",
  "wind",
  "soiling",
]);

type CatalogSearch = {
  discipline?: string;
  compare?: string;
  model?: string;
};

// Only the pages listed in generateStaticParams exist: anything else (including a
// hidden product) is a real HTTP 404, not a streamed "not found" page.
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    { slug: "weather-monitoring-station" },
    ...[...PRODUCT_PAGES].map((slug) => ({ slug })),
  ];
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<CatalogSearch>;
}): Promise<Metadata> {
  const { slug } = await params;
  await searchParams;
  const catalog = await getCatalog();
  const category = findCategory(catalog.categories, slug);
  if (category && slug === "weather-monitoring-station") {
    return buildMetadata({
      title: "Weather monitoring station (WMS) for solar power plants",
      description:
        "Turnkey weather monitoring stations for solar power plants: pyranometers (GHI/GTI), DNI, DHI, wind, rain, module and ambient temperature, soiling and cloud-cover sensors with Heyday dataloggers. IEC 61724-1 monitoring.",
      path: "/products/weather-monitoring-station",
      image: { url: "/products/heyday-wms-station-share.jpg", alt: "Heyday weather monitoring station with pyranometers, wind sensors, solar panel and data logger" },
    });
  }
  const product = findProduct(catalog.categories, slug);
  if (product && PRODUCT_PAGES.has(slug)) {
    const photo = productImage(slug);
    return buildMetadata({
      // " · Heyday Ventures" is appended to every title, so a Heyday maker would say it twice.
      title: product.manufacturer === "Heyday" ? product.name : `${product.name} · ${product.manufacturer}`,
      description: `${product.summary} Supplied and supported in India by Heyday Ventures.`,
      path: `/products/${slug}`,
      image: photo ? { url: photo.src, alt: photo.alt } : undefined,
    });
  }
  return { title: "Product" };
}

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<CatalogSearch>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const catalog = await getCatalog();

  if (slug === "weather-monitoring-station") {
    // Old ?discipline= links now open that measurement's sensor cards.
    if (query.discipline && WMS_DISCIPLINES.has(query.discipline)) {
      const compare = query.compare ? `&compare=${encodeURIComponent(query.compare)}` : "";
      permanentRedirect(`${sensorDisciplineHref(query.discipline)}${compare}`);
    }
    const category = categoryOrStatic(catalog.categories, slug);
    return <WeatherStation title={category.title} summary={category.summary} products={category.products} />;
  }

  if (PRODUCT_PAGES.has(slug)) {
    const product = findProduct(catalog.categories, slug) ?? findProduct(staticCatalog().categories, slug);
    if (!product) notFound();
    if (slug === "pv-analyzer" || slug === "sky-forecast") {
      const instruments = findCategory(catalog.categories, "partner-instruments")?.products ?? [];
      return <InstrumentPdp product={product} siblings={instruments} />;
    }
    return <SoftwareStage product={product} />;
  }

  notFound();
}

function findCategory(categories: Array<CatalogCategory & { products: CatalogProduct[] }>, slug: string) {
  return categories.find((category) => category.slug === slug);
}

function findProduct(categories: Array<{ products: CatalogProduct[] }>, slug: string) {
  for (const category of categories) {
    const product = category.products.find((item) => item.slug === slug);
    if (product) return product;
  }
  return undefined;
}

function categoryOrStatic(
  categories: Array<CatalogCategory & { products: CatalogProduct[] }>,
  slug: string,
) {
  return (
    findCategory(categories, slug) ??
    findCategory(staticCatalog().categories, slug) ?? {
      slug,
      title: slug,
      summary: "",
      archetype: "WMS" as const,
      sortOrder: 0,
      products: [],
    }
  );
}
