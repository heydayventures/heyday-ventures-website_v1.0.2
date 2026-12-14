import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";
import { PRODUCTS } from "@/lib/products";
import { catalogProductHref } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog-server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();

  const staticRoutes = [
    "",
    "/products",
    "/products/sensors",
    "/products/software",
    "/products/partner-devices",
    "/about",
    "/careers",
    "/downloads",
    "/news",
    "/knowledge",
    "/blogs",
    "/contact",
    "/privacy",
    "/terms",
    "/cookies",
  ].map((path) => ({
    url: `${base}${path || "/"}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  // Category and platform pages, then every published catalog SKU (from the
  // database, falling back to the static catalog), each at its own URL.
  const catalog = await getCatalog();
  const paths = new Set<string>(PRODUCTS.map((p) => `/products/${p.slug}`));
  for (const category of catalog.categories) {
    for (const product of category.products) paths.add(catalogProductHref(product));
  }

  const products = [...paths].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...products];
}
