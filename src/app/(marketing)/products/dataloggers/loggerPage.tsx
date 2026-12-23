import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { DataloggerStage } from "@/components/marketing/catalog/DataloggerStage";
import { Breadcrumbs } from "@/components/marketing/catalog/Breadcrumbs";
import { LoggerSensors } from "@/components/marketing/catalog/LoggerSensors";
import { ConnectsToSection } from "@/components/marketing/catalog/pdp/ConnectsToSection";
import { loggerPath } from "@/components/marketing/catalog/pdp/signal-paths";
import "@/components/marketing/catalog/pdp/pdp.css";
import { getCatalogCategory } from "@/lib/catalog-server";
import { isSensor } from "@/lib/catalog";

export const DEFAULT_LOGGER = "hs-dl-370-pro";

/** Shared by /products/dataloggers and /products/dataloggers/[slug]. */
export async function loggerMetadata(slug?: string): Promise<Metadata> {
  const category = await getCatalogCategory("dataloggers");
  const product = slug ? category?.products.find((item) => item.slug === slug) : undefined;
  if (product) {
    return buildMetadata({
      title: `${product.name} solar datalogger`,
      description: `${product.summary} Made and supported in India by Heyday Ventures.`,
      path: `/products/dataloggers/${product.slug}`,
    });
  }
  return buildMetadata({
    title: category?.title ?? "Dataloggers",
    description: category?.summary ?? "Heyday HS-DL dataloggers for solar power plants.",
    path: "/products/dataloggers",
  });
}

export async function LoggerPage({ slug }: { slug?: string }) {
  const category = await getCatalogCategory("dataloggers");
  if (!category) notFound();
  const products = category.products;
  if (slug && !products.some((product) => product.slug === slug)) notFound();
  const model =
    slug ??
    products.find((product) => product.slug === DEFAULT_LOGGER)?.slug ??
    products[0]?.slug ??
    "";
  const active = products.find((product) => product.slug === model);
  const station = await getCatalogCategory("weather-monitoring-station");
  const sensors = (station?.products ?? []).filter((product) => isSensor(product) && product.published);

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Products", href: "/products" },
          { label: "Dataloggers", href: "/products/dataloggers" },
          ...(slug && active ? [{ label: active.name, href: `/products/dataloggers/${active.slug}` }] : []),
        ]}
        className="site-shell pt-24 sm:pt-28"
      />
      <DataloggerStage
        title={category.title}
        summary={category.summary}
        products={products}
        model={model}
      />
      <div className="site-shell logger-extra">
        {active ? (
          <ConnectsToSection
            steps={loggerPath(active)}
            lead={`Where the ${active.name} sits between the field and your dashboards.`}
          />
        ) : null}
        {active ? <LoggerSensors model={active} sensors={sensors} /> : null}
      </div>
    </>
  );
}
