/** Canonical CMS pages for the public site IA (admin list + seed alignment). */
export const ADMIN_PAGE_CATALOG = [
  { slug: "home", title: "Home", group: "Site" },
  {
    slug: "products/weather-sensors",
    title: "Weather Sensors",
    group: "Products",
  },
  { slug: "products/dataloggers", title: "Dataloggers", group: "Products" },
  { slug: "products/pv-analyzer", title: "PV Analyzer", group: "Products" },
  {
    slug: "products/sky-insight",
    title: "Sky Forecast",
    group: "Products",
  },
  { slug: "products/sun-scada", title: "SUN-SCADA", group: "Products" },
  {
    slug: "products/energy-management-system",
    title: "Energy Management System",
    group: "Products",
  },
  { slug: "products/bess", title: "BESS", group: "Products" },
  {
    slug: "products/central-monitoring-system",
    title: "Central Monitoring System",
    group: "Products",
  },
  {
    slug: "products/mobile-apps",
    title: "Android & iOS Application",
    group: "Products",
  },
  { slug: "about", title: "About Us", group: "Site" },
  { slug: "careers", title: "Careers", group: "Site" },
  { slug: "downloads", title: "Downloads", group: "Site" },
  { slug: "contact", title: "Contact Us", group: "Site" },
  { slug: "privacy", title: "Privacy Policy", group: "Legal" },
  { slug: "terms", title: "Terms of Service", group: "Legal" },
  { slug: "cookies", title: "Cookie Policy", group: "Legal" },
] as const;

export type AdminPageSlug = (typeof ADMIN_PAGE_CATALOG)[number]["slug"];

const ORDER = new Map(
  ADMIN_PAGE_CATALOG.map((p, i) => [p.slug, i] as const),
);

export function sortAdminPages<T extends { slug: string }>(pages: T[]): T[] {
  return [...pages].sort((a, b) => {
    const ai = ORDER.get(a.slug as AdminPageSlug) ?? 999;
    const bi = ORDER.get(b.slug as AdminPageSlug) ?? 999;
    if (ai !== bi) return ai - bi;
    return a.slug.localeCompare(b.slug);
  });
}

export function publicPathForSlug(slug: string): string {
  if (slug === "home") return "/";
  return `/${slug}`;
}
