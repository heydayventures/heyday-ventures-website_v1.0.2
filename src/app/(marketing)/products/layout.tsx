import { CatalogCommandPalette } from "@/components/marketing/catalog/CatalogCommandPalette";
import { CompareProvider } from "@/components/marketing/catalog/compare/CompareProvider";
import { CompareTray } from "@/components/marketing/catalog/compare/CompareTray";
import "@/components/marketing/catalog/compare/compare.css";
import { getCatalog } from "@/lib/catalog-server";

export default async function ProductsLayout({ children }: { children: React.ReactNode }) {
  const catalog = await getCatalog();
  const products = catalog.categories.flatMap((category) =>
    category.products.map((product) => ({
      slug: product.slug,
      categorySlug: product.categorySlug,
      categoryTitle: category.title,
      name: product.name,
      sku: product.sku,
      manufacturer: product.manufacturer,
      subDiscipline: product.subDiscipline,
      protocolBadges: product.protocolBadges,
    })),
  );

  // The quote list (BomProvider) lives in the marketing layout so the header
  // badge works on every page; the palette stays catalog-only.
  return (
    <CompareProvider>
      <CatalogCommandPalette products={products}>{children}</CatalogCommandPalette>
      <CompareTray />
    </CompareProvider>
  );
}
