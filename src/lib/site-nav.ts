import { visibleLinks } from "@/lib/product-visibility";
import { solutionItemHref } from "@/lib/solution-items";

/**
 * Information architecture for the header's full-page menus and the
 * Solutions / Industries routes they link to.
 */

export type NavLeaf = {
  id: string;
  label: string;
  hint?: string;
  href: string;
  badge?: "New";
  /** Short monospace scope chip, e.g. "On-prem / cloud". */
  tag?: string;
  /** Protocol / capability chips shown in the left-rail snapshot. */
  specs?: readonly string[];
};

export type ProductMenuGroup = {
  id: string;
  title: string;
  href: string;
  items: NavLeaf[];
};

export type ProductMenuSection = {
  id: string;
  eyebrow: string;
  groups: ProductMenuGroup[];
};

const ALL_PRODUCT_MENU: readonly ProductMenuSection[] = [
  {
    id: "catalog",
    eyebrow: "Product line",
    groups: [
      {
        id: "field-edge",
        title: "Field sensing & edge",
        href: "/products/weather-monitoring-station",
        items: [
          {
            id: "wms",
            label: "Weather Monitoring Station",
            hint: "Irradiance · wind · temperature · humidity",
            href: "/products/weather-monitoring-station",
          },
          {
            id: "heysense",
            label: "Heysense sensors",
            hint: "Heyday's in-house wind, rain, temperature & soiling sensors",
            href: "/products/heysense",
          },
          {
            id: "dataloggers",
            label: "Dataloggers",
            hint: "Multi-protocol acquisition · local buffering",
            href: "/products/dataloggers",
          },
        ],
      },
      {
        id: "plant-software",
        title: "Plant & fleet software",
        href: "/products/software",
        items: [
          {
            id: "sun-scada",
            label: "SUN-SCADA",
            hint: "Supervisory control for solar power plants",
            href: "/products/sun-scada",
            tag: "On-prem / cloud",
            specs: ["Modbus TCP/IP", "IEC 61850", "OPC UA", "1s Polling"],
          },
          {
            id: "cms",
            label: "Central Monitoring System",
            hint: "Multi-site fleet oversight",
            href: "/products/cms",
            tag: "Fleet",
          },
          {
            id: "ems",
            label: "Energy Management System",
            hint: "Generation, load & storage dispatch",
            href: "/products/ems",
          },
          {
            // Hidden for now (product-visibility.ts); kept so it returns with one change.
            id: "bess",
            label: "BESS",
            hint: "Battery monitoring & control",
            href: "/products/bess",
            specs: ["SOC/SOH Balancing", "Thermal Telemetry", "Peak Shaving"],
          },
        ],
      },
      {
        id: "analytics-mobile",
        title: "Analytics & mobile",
        href: "/products/pv-analyzer",
        items: [
          {
            id: "pv-analyzer",
            label: "PV Analyzer",
            hint: "I-V curve tracing · modules & strings",
            href: "/products/pv-analyzer",
          },
          {
            id: "sky-forecast",
            label: "Solar Forecasting",
            hint: "All-sky imager · cloud monitoring & forecasts",
            href: "/products/sky-forecast",
            specs: ["180° sky view", "Day & night", "Intra-hour forecasts"],
          },
          {
            id: "mobile-apps",
            label: "Android & iOS Application",
            hint: "Plant status & alarms in the field",
            href: "/products/mobile-apps",
          },
        ],
      },
    ],
  },
];

/** Left-rail pitch for the company mega menu (and About page footer line). */
/**
 * Company mega menu — same LinkGridPane layout as Solutions / Products
 * (eyebrow → group title with icon → leaf rows with hint).
 */
const ALL_COMPANY_MENU: readonly ProductMenuSection[] = [
  {
    id: "explore",
    eyebrow: "Explore",
    groups: [
      {
        id: "about",
        title: "About",
        href: "/about",
        items: [
          {
            id: "about",
            label: "About us",
            hint: "Vision, mission, values and the people behind Heyday",
            href: "/about",
          },
          {
            id: "careers",
            label: "Careers",
            hint: "Roles across engineering, field and operations",
            href: "/careers",
          },
          {
            id: "exhibitions",
            label: "Exhibitions",
            hint: "Meet us at WFES Abu Dhabi and Solar & Storage Live Thailand",
            href: "/exhibitions",
          },
          {
            id: "contact",
            label: "Contact us",
            hint: "Reach the team in Noida",
            href: "/contact",
          },
        ],
      },
      {
        id: "learn",
        title: "Learn",
        href: "/news",
        items: [
          {
            id: "news",
            label: "News",
            hint: "Product launches, company and PM-KUSUM updates",
            href: "/news",
          },
          {
            id: "knowledge",
            label: "Knowledge articles",
            hint: "IEC 61724-1, performance ratio, soiling and Modbus guides",
            href: "/knowledge",
          },
          {
            id: "blogs",
            label: "Blogs",
            hint: "Field perspectives from our engineers",
            href: "/blogs",
          },
          {
            id: "downloads",
            label: "Resource library",
            hint: "Datasheets, manuals and downloads",
            href: "/downloads",
          },
        ],
      },
    ],
  },
];

export type Solution = {
  slug: string;
  label: string;
  /** Short line shown in the menu and on cards. */
  summary: string;
  description: string;
  items: {
    id: string;
    label: string;
    body: string;
    tag?: string;
    specs?: readonly string[];
  }[];
};

export const SOLUTIONS: readonly Solution[] = [
  {
    slug: "unified-renewable-solution",
    label: "Unified Renewable Solution (URS)",
    summary: "One stack from plant control to fleet analytics.",
    description:
      "SCADA, plant control, monitoring, analytics, maintenance and storage management working as one system for utility and hybrid plants.",
    items: [
      { id: "scada", label: "SCADA", body: "Real-time supervisory control, alarms and historian for solar power plants." },
      { id: "ppc", label: "PPC", body: "Power plant controller for grid-code compliant active and reactive power control.", tag: "Grid-code", specs: ["Active/Reactive Power", "Ramp-rate control", "CEA Grid Code"] },
      { id: "cms", label: "CMS", body: "Central monitoring across sites with fleet-level KPIs and escalation.", tag: "Fleet" },
      { id: "advance-analytics", label: "Advanced Analytics", body: "Loss attribution, baselines and performance diagnostics." },
      { id: "ams-cmms", label: "AMS/CMMS", body: "Asset and maintenance management — work orders, spares and SLAs." },
      { id: "ems-bess", label: "EMS", body: "Energy management and storage dispatch for hybrid sites." },
    ],
  },
  {
    slug: "pm-kusum",
    label: "PM-KUSUM",
    summary: "Monitoring for decentralised solar under PM-KUSUM.",
    description:
      "Remote monitoring, metering and reporting for feeder-level and farm-level solar power plants and solar pumps under the PM-KUSUM scheme.",
    items: [
      { id: "component-a", label: "Component A: grid-connected plants", body: "Decentralised grid-connected solar power plants on farmers' land.", tag: "Grid" },
      { id: "component-b", label: "Component B: standalone solar pumps", body: "Standalone solar agricultural pumps with remote monitoring.", tag: "Off-grid" },
      { id: "component-c", label: "Component C: pump and feeder solarisation", body: "Solarisation of grid-connected pumps and agricultural feeders (C-FLS).", tag: "Feeder" },
    ],
  },
  {
    slug: "electrical-panels",
    label: "Electrical Panels",
    summary: "Engineered panels for solar and industrial sites.",
    description:
      "Factory-built AC and DC distribution, control and SCADA panels designed for field reliability and clean integration.",
    items: [
      { id: "acdb-dcdb", label: "ACDB / DCDB", body: "AC and DC distribution boards for PV plants." },
      { id: "lt-panels", label: "LT Panels", body: "Low-tension distribution and metering panels." },
      { id: "scada-panels", label: "SCADA & Control Panels", body: "Pre-wired communication and control enclosures." },
    ],
  },
  {
    slug: "water-solutions",
    label: "Water Solutions",
    summary: "Telemetry for pumping, levels and water quality.",
    description:
      "Monitoring and automation for solar pumping, reservoirs and treatment — with alerts teams can act on.",
    items: [
      { id: "solar-pumping", label: "Solar Pumping RMS", body: "Remote monitoring for solar water pumps." },
      { id: "level-flow", label: "Level & Flow Monitoring", body: "Tank, reservoir and pipeline telemetry." },
      { id: "water-quality", label: "Water Quality", body: "pH, turbidity and conductivity monitoring." },
    ],
  },
  {
    slug: "industrial-iot",
    label: "Industrial IoT",
    summary: "Connected sensing for plants and facilities.",
    description:
      "Gateways, sensors and dashboards that bring machine, energy and environment data into one operational view.",
    items: [
      { id: "remote-monitoring", label: "Remote Asset Monitoring", body: "Condition and status of distributed equipment." },
      { id: "energy-metering", label: "Energy Metering", body: "Sub-metering and consumption analytics." },
      { id: "gateways", label: "IoT Gateways", body: "Edge acquisition with secure cloud forwarding.", tag: "Edge" },
    ],
  },
  {
    slug: "infrastructure-solutions",
    label: "Infrastructure Solutions",
    summary: "Smart monitoring for public and site infrastructure.",
    description:
      "Monitoring and control for lighting, EV charging and site infrastructure — engineered for uptime.",
    items: [
      { id: "street-lighting", label: "Smart Street Lighting", body: "Remote control and fault detection for lighting networks." },
      { id: "ev-charging", label: "EV Charging Monitoring", body: "Charger availability, energy and alarms." },
      { id: "site-security", label: "Site Monitoring", body: "Perimeter, environment and access telemetry." },
    ],
  },
];

export function getSolution(slug: string) {
  return SOLUTIONS.find((s) => s.slug === slug);
}

type MegaSolutionSlug = "unified-renewable-solution" | "pm-kusum" | "industrial-iot";

function solutionMenuGroup(slug: MegaSolutionSlug): ProductMenuGroup {
  const solution = getSolution(slug);
  if (!solution) {
    throw new Error(`Unknown solution slug: ${slug}`);
  }
  return {
    id: solution.slug,
    title: solution.label,
    href: `/solutions/${solution.slug}`,
    items: solution.items.map((item) => ({
      id: item.id,
      label: item.label,
      hint: item.body,
      href: solutionItemHref(solution.slug, item.id),
      tag: item.tag,
      specs: item.specs,
    })),
  };
}

/** Mega-menu IA — a subset of SOLUTIONS, laid out like PRODUCT_MENU. */
export const SOLUTION_MENU: readonly ProductMenuSection[] = [
  {
    id: "lines",
    eyebrow: "Solution lines",
    groups: [
      {
        ...solutionMenuGroup("unified-renewable-solution"),
        title: "Unified Renewable Solution",
      },
      solutionMenuGroup("pm-kusum"),
      solutionMenuGroup("industrial-iot"),
    ],
  },
];

export type Industry = {
  slug: string;
  label: string;
  summary: string;
  description: string;
  image: string;
  products: { label: string; href: string }[];
};

const unsplash = (id: string) =>
  `https://images.unsplash.com/${id}?q=70&w=900&auto=format&fit=crop`;

const ALL_INDUSTRIES: readonly Industry[] = [
  {
    slug: "solar",
    label: "Solar",
    summary: "Utility, C&I and rooftop PV.",
    description:
      "Bankable weather data, SCADA and analytics for plants from rooftop arrays to multi-hundred-MW parks.",
    image: unsplash("photo-1509391366360-2e959784a276"),
    products: [
      { label: "SUN-SCADA", href: "/products/sun-scada" },
      { label: "Weather Sensors", href: "/products/weather-monitoring-station" },
      { label: "PV Analyzer", href: "/products/pv-analyzer" },
    ],
  },
  {
    slug: "energy-management",
    label: "Energy & storage",
    summary: "Hybrid plants, storage and site energy.",
    description:
      "Coordinate generation, load and storage with EMS and BESS software that speaks the same language as the plant.",
    image: unsplash("photo-1473341304170-971dccb5ac1e"),
    products: [
      { label: "Energy Management System", href: "/products/ems" },
      { label: "BESS", href: "/products/bess" },
      { label: "Central Monitoring", href: "/products/cms" },
    ],
  },
  {
    slug: "wind",
    label: "Wind",
    summary: "Onshore and offshore wind farms.",
    description:
      "Met masts, wind resource sensing and fleet monitoring for wind and wind-solar hybrid portfolios.",
    image: unsplash("photo-1548337138-e87d889cc369"),
    products: [
      { label: "Weather Sensors", href: "/products/weather-monitoring-station" },
      { label: "Dataloggers", href: "/products/dataloggers" },
      { label: "Central Monitoring", href: "/products/cms" },
    ],
  },
  {
    slug: "agriculture",
    label: "Agriculture",
    summary: "Agri-weather, pumping and agrivoltaics.",
    description:
      "Field weather, soil and pumping telemetry that helps growers and agrivoltaic sites plan with confidence.",
    image: unsplash("photo-1625246333195-78d9c38ad449"),
    products: [
      { label: "Weather Sensors", href: "/products/weather-monitoring-station" },
      { label: "Dataloggers", href: "/products/dataloggers" },
      { label: "Mobile Apps", href: "/products/mobile-apps" },
    ],
  },
  {
    slug: "meteorological",
    label: "Meteorological",
    summary: "Weather networks and research stations.",
    description:
      "Calibrated automatic weather stations and data pipelines for meteorological networks and research.",
    image: unsplash("photo-1504608524841-42fe6f032b4b"),
    products: [
      { label: "Weather Sensors", href: "/products/weather-monitoring-station" },
      { label: "Solar Forecasting", href: "/products/sky-forecast" },
      { label: "Dataloggers", href: "/products/dataloggers" },
    ],
  },
  {
    slug: "defence",
    label: "Defence",
    summary: "Ruggedised sensing and site power.",
    description:
      "Rugged sensing, secure monitoring and resilient power visibility for defence sites and field operations.",
    image: unsplash("photo-1508614589041-895b88991e3e"),
    products: [
      { label: "Weather Sensors", href: "/products/weather-monitoring-station" },
      { label: "Energy Management System", href: "/products/ems" },
      { label: "SUN-SCADA", href: "/products/sun-scada" },
    ],
  },
];

export function getIndustry(slug: string) {
  return INDUSTRIES.find((i) => i.slug === slug);
}

/** Product menu without hidden products (product-visibility.ts). */
export const PRODUCT_MENU: readonly ProductMenuSection[] = ALL_PRODUCT_MENU.map((section) => ({
  ...section,
  groups: section.groups.map((group) => ({ ...group, items: visibleLinks(group.items) })),
}));

/** Industries with links to hidden products removed. */
/** Company menu without hidden pages (the Resource library is hidden for now). */
export const COMPANY_MENU: readonly ProductMenuSection[] = ALL_COMPANY_MENU.map((section) => ({
  ...section,
  groups: section.groups.map((group) => ({ ...group, items: visibleLinks(group.items) })),
}));

const COMPANY_PATHS = [
  ...new Set(
    ALL_COMPANY_MENU.flatMap((section) =>
      section.groups.flatMap((group) => [group.href, ...group.items.map((item) => item.href)]),
    ).map((href) => href.split("#")[0]),
  ),
];

/** True on any page listed in the Company menu, and on pages under it. */
export function isCompanyPath(pathname: string) {
  return COMPANY_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export const INDUSTRIES: readonly Industry[] = ALL_INDUSTRIES.map((industry) => ({
  ...industry,
  products: visibleLinks(industry.products),
}));
