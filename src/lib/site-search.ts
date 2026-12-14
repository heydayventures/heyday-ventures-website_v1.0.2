import { PRODUCTS } from "@/lib/products";
import { CATALOG_PRODUCTS, catalogProductHref } from "@/lib/catalog";

export type SearchHit = {
  href: string;
  title: string;
  description: string;
  group: "Pages" | "Products" | "Datasheets" | "Legal";
  tag: string;
  /** Optional keys used by Looking-for chips */
  keys?: string[];
};

export type LookingForChip = {
  id: string;
  label: string;
  /** Terms used to filter hits when this chip is selected */
  match: string[];
};

export const LOOKING_FOR: LookingForChip[] = [
  {
    id: "weather-station",
    label: "Weather station",
    match: ["weather", "sensor", "station", "weather-sensors"],
  },
  {
    id: "sun-scada",
    label: "SUN-SCADA",
    match: ["sun scada", "sun-scada", "scada"],
  },
  {
    id: "pv-analyzer",
    label: "PV Analyzer",
    match: ["pv analyzer", "pv-analyzer", "analyzer"],
  },
  {
    id: "solar-forecast",
    label: "Solar forecast",
    match: ["sky insight", "forecast", "solar forecast", "sky-insight"],
  },
  {
    id: "datasheet",
    label: "Datasheet",
    match: ["datasheet", "download", "brochure", "resource"],
  },
];

const PAGES: SearchHit[] = [
  {
    href: "/",
    title: "Home",
    description: "Heyday Ventures — our technology, your success.",
    group: "Pages",
    tag: "Page",
  },
  {
    href: "/products",
    title: "Products",
    description: "Sun SCADA, sensors, PV Analyzer, and Sky Insight.",
    group: "Pages",
    tag: "Page",
  },
  {
    href: "/about",
    title: "About Us",
    description: "Who we are and how we build for solar operations.",
    group: "Pages",
    tag: "Page",
  },
  {
    href: "/careers",
    title: "Careers",
    description: "SCADA, sensing, analytics and commissioning roles in Noida.",
    group: "Pages",
    tag: "Page",
  },
  {
    href: "/downloads",
    title: "Downloads",
    description: "Datasheets and technical resources.",
    group: "Pages",
    tag: "Page",
    keys: ["datasheet", "download", "brochure", "resource"],
  },
  {
    href: "/news",
    title: "News",
    description: "Company updates and announcements.",
    group: "Pages",
    tag: "Page",
  },
  {
    href: "/knowledge",
    title: "Knowledge articles",
    description: "Guides for operators and EPCs.",
    group: "Pages",
    tag: "Page",
    keys: ["knowledge", "article", "guide"],
  },
  {
    href: "/blogs",
    title: "Blogs",
    description: "Perspectives from the field.",
    group: "Pages",
    tag: "Page",
    keys: ["blog", "blogs"],
  },
  {
    href: "/contact",
    title: "Contact Us",
    description: "Talk to Heyday about your site and product needs.",
    group: "Pages",
    tag: "Page",
  },
  {
    href: "/privacy",
    title: "Privacy Policy",
    description: "How we collect and use personal information.",
    group: "Legal",
    tag: "Legal",
    keys: ["privacy", "gdpr", "data"],
  },
  {
    href: "/terms",
    title: "Terms of Service",
    description: "Terms governing use of the Heyday Ventures website.",
    group: "Legal",
    tag: "Legal",
    keys: ["terms", "conditions", "legal"],
  },
  {
    href: "/cookies",
    title: "Cookie Policy",
    description: "How cookies and similar technologies are used on this site.",
    group: "Legal",
    tag: "Legal",
    keys: ["cookie", "cookies", "tracking"],
  },
];

const PAGE_PRODUCT_HITS: SearchHit[] = PRODUCTS.map((p) => ({
  href: `/products/${p.slug}`,
  title: p.title,
  description: p.blurb,
  group: "Products" as const,
  tag: "Product",
  keys: [p.slug, p.title.toLowerCase(), p.shortTitle.toLowerCase(), p.blurb.toLowerCase()],
}));

/** Individual sensors and loggers, so a search for a model lands on its page. */
const SKU_HITS: SearchHit[] = CATALOG_PRODUCTS.filter(
  (p) => p.published && (p.categorySlug === "weather-monitoring-station" || p.categorySlug === "dataloggers"),
).map((p) => ({
  href: catalogProductHref(p),
  title: p.name,
  description: p.summary,
  group: "Products" as const,
  tag: p.categorySlug === "dataloggers" ? "Logger" : "Sensor",
  keys: [p.slug, p.name.toLowerCase(), p.sku.toLowerCase(), p.manufacturer.toLowerCase(), p.subDiscipline],
}));

const PRODUCT_HITS: SearchHit[] = [...PAGE_PRODUCT_HITS, ...SKU_HITS];

const DATASHEET_HITS: SearchHit[] = [
  {
    href: "/downloads",
    title: "Product datasheets",
    description: "Request or download the latest product datasheets and brochures.",
    group: "Datasheets",
    tag: "Datasheet",
    keys: ["datasheet", "download", "brochure", "resource"],
  },
  {
    href: "/downloads",
    title: "Technical resources",
    description: "Specs and technical material for solar operations teams.",
    group: "Datasheets",
    tag: "Datasheet",
    keys: ["datasheet", "download", "technical", "resource"],
  },
];

const ALL = [...PAGES, ...PRODUCT_HITS, ...DATASHEET_HITS];

function hitMatchesTerms(hit: SearchHit, terms: string[]) {
  const hay = `${hit.title} ${hit.description} ${hit.group} ${hit.tag} ${hit.href} ${(hit.keys ?? []).join(" ")}`.toLowerCase();
  return terms.some((term) => hay.includes(term.toLowerCase()));
}

export function filterByLookingFor(chipId: string | null): SearchHit[] {
  if (!chipId) return [];
  const chip = LOOKING_FOR.find((c) => c.id === chipId);
  if (!chip) return [];
  return ALL.filter((hit) => hitMatchesTerms(hit, chip.match));
}

export function searchSite(query: string, limit = 10): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL.slice(0, limit);

  const scored = ALL.map((hit) => {
    const hay = `${hit.title} ${hit.description} ${hit.group} ${hit.tag} ${(hit.keys ?? []).join(" ")}`.toLowerCase();
    let score = 0;
    if (hit.title.toLowerCase().startsWith(q)) score += 40;
    if (hit.title.toLowerCase().includes(q)) score += 20;
    if (hay.includes(q)) score += 10;
    q.split(/\s+/).forEach((part) => {
      if (part && hay.includes(part)) score += 4;
    });
    // Tie-break toward pages, but only for hits that actually matched.
    if (score > 0 && hit.group === "Pages") score += 1;
    return { hit, score };
  })
    .filter((row) => row.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return 0;
    });

  return scored.slice(0, limit).map((row) => row.hit);
}
