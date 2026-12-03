import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/marketing/PageHero";
import { FilterBar, type CatalogFilters } from "@/components/marketing/catalog/FilterBar";
import { SignalChain } from "@/components/marketing/catalog/SignalChain";
import { SpecCard } from "@/components/marketing/catalog/SpecCard";
import { CATEGORY_PAGE, catalogProductHref } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog-server";
import { AnimatedContent } from "@/components/motion/AnimatedContent";
import { ScrollStack } from "@/components/motion/ScrollStack";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import "@/components/marketing/catalog/Catalog.css";

type ProductSearch = CatalogFilters;

/** Where each category card in the range stack leads. */
const CATEGORY_HREF: Record<string, { href: string; label: string }> = {
  "weather-monitoring-station": {
    href: "/products/weather-monitoring-station",
    label: "Open the weather station",
  },
  dataloggers: { href: "/products/dataloggers", label: "Compare logger models" },
  software: { href: "/products?category=software", label: "See the platforms" },
  "partner-instruments": {
    href: "/products?category=partner-instruments",
    label: "See partner instruments",
  },
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<ProductSearch>;
}): Promise<Metadata> {
  await searchParams;
  return {
    title: "Products",
    description:
      "Weather stations, Heyday dataloggers, SUN-SCADA, CMS, EMS, BESS and partner instruments.",
  };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<ProductSearch>;
}) {
  const filters = await searchParams;
  // Categories with their own page are never shown as a filtered grid —
  // shared or bookmarked ?category= links go straight to the page.
  if (filters.category && CATEGORY_PAGE[filters.category]) {
    redirect(CATEGORY_PAGE[filters.category]);
  }
  const catalog = await getCatalog();
  const products = catalog.categories.flatMap((category) =>
    category.products.map((product) => ({ ...product, categoryTitle: category.title })),
  );
  const filtered = products.filter((product) => {
    if (filters.category && filters.category !== "all" && product.categorySlug !== filters.category) {
      return false;
    }
    if (filters.oem && filters.oem !== "all" && product.manufacturer !== filters.oem) return false;
    if (filters.origin === "in-house" && !product.isInHouse) return false;
    if (filters.origin === "partner" && product.isInHouse) return false;
    if (
      filters.protocol &&
      filters.protocol !== "all" &&
      !product.protocolBadges.includes(filters.protocol)
    ) {
      return false;
    }
    return true;
  });

  const oems = [...new Set(products.map((product) => product.manufacturer))].sort();
  const protocols = [...new Set(products.flatMap((product) => product.protocolBadges))].sort();
  const activeCategory = catalog.categories.find(
    (category) => category.slug === filters.category,
  );
  const unfiltered = [filters.category, filters.oem, filters.origin, filters.protocol].every(
    (value) => !value || value === "all",
  );

  return (
    <>
      <PageHero
        title="Products"
        description="Sensors, loggers and the software that runs a plant, from the roof to the fleet desk."
      />
      <div className="site-shell pb-16">
        <SignalChain
          category={filters.category}
          counts={Object.fromEntries(
            catalog.categories.map((item) => [item.slug, item.products.length]),
          )}
        />
        <FilterBar
          filters={filters}
          categories={catalog.categories.map((category) => ({
            slug: category.slug,
            title: category.title,
          }))}
          oems={oems}
          protocols={protocols}
          resultCount={filtered.length}
          totalCount={products.length}
        />
        {activeCategory ? (
          <p className="catalog-context">{activeCategory.summary}</p>
        ) : null}
        {filtered.length === 0 ? (
          <div className="catalog-empty-state">
            <p className="catalog-empty-state__title">No products match these filters</p>
            <p className="catalog-empty-state__body">
              {products.length} products are in the catalog. Try widening one filter, or start
              again from the full list.
            </p>
            <Link scroll={false} href="/products" className="catalog-empty-state__reset">
              Clear all filters
            </Link>
          </div>
        ) : (
          <ul className="catalog-grid">
            {filtered.map((product, index) => (
              <li key={product.slug}>
                <AnimatedContent
                  className="catalog-grid__cell"
                  delay={(index % 3) * 0.07}
                  distance={26}
                  scale={0.98}
                  duration={0.55}
                >
                <SpotlightCard>
                <SpecCard
                  href={catalogProductHref(product)}
                  name={product.name}
                  sku={product.sku}
                  manufacturer={product.manufacturer}
                  summary={product.summary}
                  badges={product.protocolBadges}
                  productId={product.slug}
                  specs={product.specs}
                  isInHouse={product.isInHouse}
                  subDiscipline={product.subDiscipline}
                  categorySlug={product.categorySlug}
                  slug={product.slug}
                />
                </SpotlightCard>
                </AnimatedContent>
              </li>
            ))}
          </ul>
        )}

        {unfiltered ? (
          <section className="catalog-range" aria-labelledby="catalog-range-title">
            <AnimatedContent distance={24}>
              <p className="type-kicker text-xs text-accent">The range</p>
              <h2 id="catalog-range-title" className="catalog-range__title">
                From the roof to the fleet desk
              </h2>
            </AnimatedContent>
            {/* Parks below the sticky filter bar (84px offset + bar + count line). */}
            <ScrollStack className="catalog-range__stack" topOffset={12.5} stagger={1.35}>
              {catalog.categories.map((category, index) => {
                const target = CATEGORY_HREF[category.slug];
                return (
                  <article key={category.slug} className="catalog-range__card">
                    <span className="catalog-range__index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="catalog-range__copy">
                      <h3>{category.title}</h3>
                      <p>{category.summary}</p>
                    </div>
                    <div className="catalog-range__meta">
                      <span className="catalog-range__count">
                        {category.products.length}{" "}
                        {category.products.length === 1 ? "product" : "products"}
                      </span>
                      {target ? (
                        <Link href={target.href} className="catalog-range__link">
                          {target.label} <span aria-hidden>→</span>
                        </Link>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </ScrollStack>
          </section>
        ) : null}
      </div>
    </>
  );
}
