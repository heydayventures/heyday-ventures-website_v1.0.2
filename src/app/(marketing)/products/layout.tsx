import { BomProvider } from "@/components/marketing/catalog/BomProvider";
import { CatalogCommandPalette } from "@/components/marketing/catalog/CatalogCommandPalette";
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

  return (
    <BomProvider>
      <CatalogCommandPalette products={products}>{children}</CatalogCommandPalette>
    </BomProvider>
  );
}
