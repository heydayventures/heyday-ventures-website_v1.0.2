import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DataloggerStage } from "@/components/marketing/catalog/DataloggerStage";
import { PvCurve } from "@/components/marketing/catalog/PvCurve";
import { SkyScrubber } from "@/components/marketing/catalog/SkyScrubber";
import { SoftwareStage } from "@/components/marketing/catalog/SoftwareStage";
import { WeatherStation } from "@/components/marketing/catalog/WeatherStation";
import { staticCatalog, type CatalogCategory, type CatalogProduct } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog-server";
import "@/components/marketing/catalog/Catalog.css";

const PRODUCT_PAGES = new Set([
  "sun-scada",
  "cms",
  "ems",
  "bess",
  "pv-analyzer",
  "sky-forecast",
  "mobile-apps",
]);

const WMS_DISCIPLINES = new Set([
  "pyranometer",
  "dhi",
  "dni",
  "cloud-cover",
  "rain",
  "module-temp",
  "ambient-temp",
  "soiling",
]);

type CatalogSearch = {
  discipline?: string;
  compare?: string;
  model?: string;
  stage?: string;
};

export function generateStaticParams() {
  return [
    { slug: "weather-monitoring-station" },
    { slug: "dataloggers" },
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
  if (category && (slug === "weather-monitoring-station" || slug === "dataloggers")) {
    return { title: category.title, description: category.summary };
  }
  const product = findProduct(catalog.categories, slug);
  if (product && PRODUCT_PAGES.has(slug)) {
    return { title: product.name, description: product.summary };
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
    const category = categoryOrStatic(catalog.categories, slug);
    const discipline =
      query.discipline && WMS_DISCIPLINES.has(query.discipline) ? query.discipline : "pyranometer";
    const allowed = new Set(
      category.products
        .filter((product) => product.subDiscipline === discipline)
        .map((product) => product.slug),
    );
    const compare = (query.compare ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter((item, index, all) => item && allowed.has(item) && all.indexOf(item) === index)
      .slice(0, 3);
    return (
      <WeatherStation
        title={category.title}
        summary={category.summary}
        products={category.products}
        discipline={discipline}
        compare={compare}
      />
    );
  }

  if (slug === "dataloggers") {
    const category = categoryOrStatic(catalog.categories, slug);
    const model = category.products.some((product) => product.slug === query.model)
      ? query.model ?? ""
      : (category.products.find((product) => product.slug === "hs-dl-370-pro")?.slug ??
        category.products[0]?.slug ??
        "");
    return (
      <DataloggerStage
        title={category.title}
        summary={category.summary}
        products={category.products}
        model={model}
      />
    );
  }

  if (PRODUCT_PAGES.has(slug)) {
    const product = findProduct(catalog.categories, slug) ?? findProduct(staticCatalog().categories, slug);
    if (!product) notFound();
    if (slug === "pv-analyzer") return <PvCurve product={product} stage={query.stage} />;
    if (slug === "sky-forecast") return <SkyScrubber product={product} stage={query.stage} />;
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
