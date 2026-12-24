import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";
import { PRODUCTS } from "@/lib/products";
import { SOLUTIONS } from "@/lib/site-nav";
import { SOLUTION_CONTENT } from "@/lib/solutions-content";
import { ARTICLES, articleHref } from "@/lib/articles";
import { SOLUTION_ITEMS } from "@/lib/solution-items";
import { catalogProductHref, sensorDisciplineHref } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog-server";

/**
 * Indexable pages only. "Coming soon" sections (solutions without content,
 * industries, news, blogs, knowledge) and the compare tool are noindex, so
 * they stay out until they have content.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();
  const entry = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly" = "monthly") => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });

  const pages = [
    entry("/", 1, "weekly"),
    entry("/products", 0.9, "weekly"),
    entry("/products/weather-monitoring-station", 0.9),
    entry("/products/dataloggers", 0.8),
    entry("/products/software", 0.8),
    entry("/products/field-instruments", 0.8),
    entry("/products/heysense", 0.8),
    entry("/solutions", 0.8),
    ...SOLUTIONS.filter((solution) => SOLUTION_CONTENT[solution.slug]).map((solution) =>
      entry(`/solutions/${solution.slug}`, 0.8),
    ),
    ...Object.keys(SOLUTION_ITEMS).map((key) => entry(`/solutions/${key}`, 0.7)),
    entry("/about", 0.7),
    entry("/contact", 0.7),
    entry("/exhibitions", 0.6, "weekly"),
    entry("/downloads", 0.5),
    entry("/careers", 0.6, "weekly"),
    entry("/news", 0.6, "weekly"),
    entry("/knowledge", 0.6, "weekly"),
    entry("/blogs", 0.6, "weekly"),
    ...ARTICLES.map((article) => ({
      ...entry(articleHref(article), 0.6),
      lastModified: new Date(article.updated ?? article.published),
    })),
    entry("/privacy", 0.2, "yearly"),
    entry("/terms", 0.2, "yearly"),
    entry("/cookies", 0.2, "yearly"),
  ];

  const catalog = await getCatalog();
  const published = catalog.categories.flatMap((category) => category.products.filter((p) => p.published));

  // One sensor-cards page per measurement that has products.
  const measures = [
    ...new Set(published.filter((p) => p.categorySlug === "weather-monitoring-station").map((p) => p.subDiscipline)),
  ].map((id) => entry(sensorDisciplineHref(id), 0.7));

  const productPaths = new Set<string>(
    PRODUCTS.map((p) => `/products/${p.slug}`).filter((path) => !pages.some((page) => page.url === `${base}${path}`)),
  );
  for (const product of published) productPaths.add(catalogProductHref(product));
  const products = [...productPaths].map((path) => entry(path, 0.7));

  return [...pages, ...measures, ...products];
}
