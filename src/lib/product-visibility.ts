/**
 * Products that stay in the code, the database and the admin panel but are
 * hidden from the public site for now: no page (404), no links, no search
 * results, no sitemap entry. To bring one back, remove its slug here.
 */
export const HIDDEN_PRODUCT_SLUGS: ReadonlySet<string> = new Set(["bess"]);

/**
 * Products no longer supplied. They are gone from the static catalog; these
 * slugs also keep any database rows off the site until
 * `npm run db:sync-catalog -- --apply` unpublishes them.
 */
export const DISCONTINUED_PRODUCT_SLUGS: ReadonlySet<string> = new Set(["ms-80m", "rs-mts009"]);

export function isHiddenProduct(slug: string) {
  return HIDDEN_PRODUCT_SLUGS.has(slug) || DISCONTINUED_PRODUCT_SLUGS.has(slug);
}

/** True for a /products/<slug> link to a hidden product. */
export function isHiddenProductHref(href: string) {
  const match = /^\/products\/([^/?#]+)/.exec(href);
  return Boolean(match && isHiddenProduct(match[1]));
}

/**
 * Site pages that stay in the code but are hidden for now: no menu, search,
 * footer or sitemap entry, and noindex. Empty: the Resource library
 * (/downloads) is live now that datasheets are hosted (lib/datasheets.ts).
 */
export const HIDDEN_PAGE_PATHS: ReadonlySet<string> = new Set<string>();

/** True for a link to a hidden page (or anything under it). */
export function isHiddenPagePath(href: string) {
  const path = href.split(/[?#]/)[0];
  return [...HIDDEN_PAGE_PATHS].some((hidden) => path === hidden || path.startsWith(`${hidden}/`));
}

/** Drop links (anything with an href) that point at hidden products or hidden pages. */
export function visibleLinks<T extends { href?: string }>(items: readonly T[]): T[] {
  return items.filter((item) => !item.href || (!isHiddenProductHref(item.href) && !isHiddenPagePath(item.href)));
}
