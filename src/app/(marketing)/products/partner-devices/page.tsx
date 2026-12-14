import type { Metadata } from "next";
import { CategoryGrid, CategoryHeader, type CategoryItem } from "@/components/marketing/catalog/CategoryGrid";
import { silhouetteFor } from "@/components/marketing/catalog/ProductArt";
import { catalogProductHref, isConfirmedSpec } from "@/lib/catalog";
import { getCatalogCategory } from "@/lib/catalog-server";
import { productImage } from "@/lib/product-images";
import "@/components/marketing/catalog/Catalog.css";
import "@/components/marketing/catalog/pdp/pdp.css";

export const metadata: Metadata = {
  title: "Partner devices",
  description: "Specialist instruments from partner OEMs, supplied with the Heyday stack.",
  alternates: { canonical: "/products/partner-devices" },
};

export default async function PartnerDevicesPage() {
  const category = await getCatalogCategory("partner-instruments");
  const products = (category?.products ?? []).filter((product) => product.published);
  const partners = [...new Set(products.map((product) => product.manufacturer))];

  return (
    <div className="pdp">
      <CategoryHeader
        crumbs={[
          { label: "Products", href: "/products" },
          { label: "Partner devices", href: "/products/partner-devices" },
        ]}
        kicker="Partner devices"
        title="Partner devices"
        summary="Specialist instruments from partner OEMs, supplied and supported with the Heyday stack. Grouped by partner."
      />
      <div className="site-shell pdp-body cat-partners">
        {partners.map((partner) => {
          const items: CategoryItem[] = products
            .filter((product) => product.manufacturer === partner)
            .map((product) => ({
              slug: product.slug,
              sku: product.sku,
              href: catalogProductHref(product),
              name: product.name,
              kicker: partner,
              summary: product.summary,
              facts: Object.entries(product.specs)
                // The partner already heads the section, so "Make" would repeat it.
                .filter(([label, value]) => label !== "Make" && isConfirmedSpec(value))
                .slice(0, 3)
                .map(([label, value]) => ({ label, value })),
              image: productImage(product.slug),
              drawing: silhouetteFor(product.subDiscipline, product.categorySlug),
              cta: "See full specs",
            }));
          return (
            <section key={partner} className="cat-partner" aria-labelledby={`partner-${partner}`}>
              <div className="cat-partner__head">
                <h2 id={`partner-${partner}`} className="pdp-h2">
                  {partner}
                </h2>
                <span className="hub-group__count">
                  {items.length} {items.length === 1 ? "device" : "devices"}
                </span>
              </div>
              <CategoryGrid items={items} />
            </section>
          );
        })}
      </div>
    </div>
  );
}
