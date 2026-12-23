import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { CategoryHeader, type CategoryItem } from "@/components/marketing/catalog/CategoryGrid";
import { SoftwareShowcase } from "@/components/marketing/catalog/SoftwareShowcase";
import { getCatalogCategory } from "@/lib/catalog-server";
import { productImage } from "@/lib/product-images";
import { isHiddenProduct } from "@/lib/product-visibility";
import "@/components/marketing/catalog/Catalog.css";
import "@/components/marketing/catalog/pdp/pdp.css";

/** Platform order and the short role each one plays. */
const PLATFORMS: { slug: string; kicker: string }[] = [
  { slug: "sun-scada", kicker: "Plant SCADA" },
  { slug: "ems", kicker: "Energy management" },
  { slug: "cms", kicker: "Central monitoring" },
  { slug: "bess", kicker: "Battery storage" },
  { slug: "mobile-apps", kicker: "Android & iOS" },
].filter((platform) => !isHiddenProduct(platform.slug));

export const metadata: Metadata = buildMetadata({
  title: "Solar power plant software: SUN-SCADA, SUN-CMS, SUN-EMS",
  description:
    "SUN-SCADA plant monitoring and control, SUN-CMS central monitoring for fleets, SUN-EMS energy management and the mobile app, from Heyday Ventures.",
  path: "/products/software",
});

export default async function SoftwarePage() {
  const category = await getCatalogCategory("software");
  const products = (category?.products ?? []).filter((product) => product.published);

  const items: CategoryItem[] = PLATFORMS.flatMap(({ slug, kicker }) => {
    const product = products.find((item) => item.slug === slug);
    if (!product) return [];
    const facts = [
      product.specs.Deployment ? { label: "Deployment", value: product.specs.Deployment } : null,
      product.specs.Scope ? { label: "Scope", value: product.specs.Scope } : null,
      product.specs.Polling ? { label: "Polling", value: product.specs.Polling } : null,
      product.protocolBadges.length > 0
        ? { label: "Protocols", value: product.protocolBadges.slice(0, 3).join(", ") }
        : null,
    ].filter((fact): fact is { label: string; value: string } => Boolean(fact));
    return [
      {
        slug: product.slug,
        sku: product.sku,
        href: `/products/${product.slug}`,
        name: product.name,
        kicker,
        summary: product.summary,
        facts: facts.slice(0, 3),
        image: productImage(product.slug),
        drawing: "scada" as const,
        cta: "See the screens",
      },
    ];
  });

  return (
    <div className="pdp">
      <CategoryHeader
        crumbs={[
          { label: "Products", href: "/products" },
          { label: "Software", href: "/products/software" },
        ]}
        kicker="Plant and fleet"
        title={category?.title ?? "Software platforms"}
        summary="One stack from a single plant to the whole fleet: pick a platform to see its screens, roles and deployment."
      />
      <div className="site-shell pdp-body">
        <SoftwareShowcase items={items} />
      </div>
    </div>
  );
}
