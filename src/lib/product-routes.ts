import { staticCatalog } from "@/lib/catalog";
import { isHiddenProduct } from "@/lib/product-visibility";

/** Products with their own page at /products/<slug>; hidden ones (product-visibility.ts) are left out. */
export const PRODUCT_PAGES: ReadonlySet<string> = new Set(
  ["sun-scada", "cms", "ems", "bess", "pv-analyzer", "sky-forecast", "mobile-apps"].filter(
    (slug) => !isHiddenProduct(slug),
  ),
);

const SECTION_PAGES = new Set([
  "weather-monitoring-station",
  "sensors",
  "heysense",
  "field-instruments",
  "software",
  "dataloggers",
  "compare",
]);

function slugsIn(categorySlug: string, publishedOnly = false) {
  const category = staticCatalog().categories.find((item) => item.slug === categorySlug);
  return new Set(
    (category?.products ?? []).filter((product) => !publishedOnly || product.published).map((product) => product.slug),
  );
}

const SENSOR_SLUGS = slugsIn("weather-monitoring-station", true);
const LOGGER_SLUGS = slugsIn("dataloggers");

/**
 * True when a /products URL has a page. Middleware answers anything else with a
 * real 404 before the products layout loads the catalog and streaming starts.
 */
export function isKnownProductPath(pathname: string) {
  const parts = pathname.replace(/\/+$/, "").split("/").slice(2);
  if (parts.length === 0) return true;
  const [first, second, ...rest] = parts;
  if (rest.length > 0) return false;
  if (second === undefined) return SECTION_PAGES.has(first) || PRODUCT_PAGES.has(first);
  if (first === "sensors") return SENSOR_SLUGS.has(second);
  if (first === "dataloggers") return LOGGER_SLUGS.has(second);
  return false;
}
