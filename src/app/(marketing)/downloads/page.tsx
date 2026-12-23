import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/catalog-server";
import { metadataForPageSlug } from "@/lib/seo";
import "@/components/marketing/catalog/Catalog.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("downloads", {
    title: "Downloads",
    description: "Datasheets for Heyday weather sensors, dataloggers, software, PV analyzer and sky imager for solar power plants.",
    path: "/downloads",
    // Hidden for now (product-visibility.ts HIDDEN_PAGE_PATHS): kept reachable, out of search.
    noindex: true,
  });
}

export default async function DownloadsPage() {
  const catalog = await getCatalog();

  return (
    <>
      <section className="site-shell pb-2 pt-28 sm:pt-32">
        <p className="type-kicker text-xs text-accent">Resource library</p>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.1rem,5vw,3.5rem)] font-semibold leading-[0.98] tracking-tight text-text">
          Downloads
        </h1>
        <p className="mt-5 max-w-2xl text-base text-text-muted sm:text-lg">
          Datasheets that are on file, and a request link for every other SKU.
        </p>
      </section>
      <div className="site-shell pb-16">
        {catalog.categories.map((category) => (
          <section key={category.slug} className="catalog-block" aria-labelledby={`downloads-${category.slug}`}>
            <h2 id={`downloads-${category.slug}`}>{category.title}</h2>
            <ul className="catalog-sensors">
              {category.products.map((product) => (
                <li key={product.slug} className="catalog-card">
                  <p className="catalog-card__sku">{product.sku}</p>
                  <h3>{product.name}</h3>
                  <p className="catalog-card__oem">{product.manufacturer}</p>
                  <div className="catalog-card__actions">
                    {product.datasheetUrl ? (
                      <a
                        className="catalog-datasheet"
                        href={product.datasheetUrl}
                        {...(product.datasheetUrl.startsWith("/")
                          ? {}
                          : { target: "_blank", rel: "noopener noreferrer" })}
                      >
                        Datasheet
                      </a>
                    ) : (
                      <Link className="catalog-datasheet" href="/contact">
                        Request datasheet
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
