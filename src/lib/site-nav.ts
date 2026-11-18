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

export const PRODUCT_MENU: readonly ProductMenuSection[] = [
  {
    id: "field",
    eyebrow: "Field hardware",
    groups: [
      {
        id: "weather",
        title: "Weather sensors",
        href: "/products/weather-sensors",
        items: [
          {
            id: "wms",
            label: "Weather Monitoring Station",
            hint: "Irradiance · wind · temperature · humidity",
            href: "/products/weather-sensors",
          },
        ],
      },
      {
        id: "logging",
        title: "Data logging",
        href: "/products/dataloggers",
        items: [
          {
            id: "dataloggers",
            label: "Dataloggers",
            hint: "Multi-protocol acquisition · local buffering",
            href: "/products/dataloggers",
          },
        ],
      },
    ],
  },
  {
    id: "intelligence",
    eyebrow: "Analytics & forecasting",
    groups: [
      {
        id: "analytics",
        title: "Performance analytics",
        href: "/products/pv-analyzer",
        items: [
          {
            id: "pv-analyzer",
            label: "PV Analyzer",
            hint: "String & inverter baselines · loss diagnostics",
            href: "/products/pv-analyzer",
          },
        ],
      },
      {
        id: "forecasting",
        title: "Forecasting",
        href: "/products/sky-insight",
        items: [
          {
            id: "sky-forecast",
            label: "Sky Forecast",
            hint: "Day-ahead & intraday solar forecasts",
            href: "/products/sky-insight",
          },
        ],
      },
    ],
  },
  {
    id: "software",
    eyebrow: "Software platforms",
    groups: [
      {
        id: "control",
        title: "Plant control",
        href: "/products/sun-scada",
        items: [
          {
            id: "sun-scada",
            label: "SUN-SCADA",
            hint: "Supervisory control for solar plants",
            href: "/products/sun-scada",
          },
          {
            id: "cms",
            label: "Central Monitoring System",
            hint: "Multi-site fleet oversight",
            href: "/products/central-monitoring-system",
          },
        ],
      },
      {
        id: "energy",
        title: "Energy & storage",
        href: "/products/energy-management-system",
        items: [
          {
            id: "ems",
            label: "Energy Management System",
            hint: "Generation, load & storage dispatch",
            href: "/products/energy-management-system",
          },
          {
            id: "bess",
            label: "BESS",
            hint: "Battery monitoring & control",
            href: "/products/bess",
          },
        ],
      },
      {
        id: "mobile",
        title: "Mobile",
        href: "/products/mobile-apps",
        items: [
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

export const COMPANY_MENU = {
  statement:
    "Heyday Ventures builds technology that helps energy operators monitor, analyse and forecast with confidence — so your success is powered by systems you can trust.",
  pillars: [
    {
      id: "focus",
      title: "Solar operations focus",
      body: "SCADA, sensing, analysis and forecasts shaped around how plants actually run.",
    },
    {
      id: "engineering",
      title: "Reliable engineering",
      body: "Designs that respect uptime, data quality and the constraints of industrial sites.",
    },
    {
      id: "partnership",
      title: "Partnership mindset",
      body: "We stay with teams from field data through to operational decisions.",
    },
  ],
  links: [
    { id: "about", label: "About us", hint: "Who we are and how we work", href: "/about" },
    { id: "careers", label: "Careers", hint: "Join the engineering team", href: "/careers" },
    { id: "downloads", label: "Downloads", hint: "Brochures, datasheets & reports", href: "/downloads" },
    { id: "contact", label: "Contact", hint: "Noida HQ · 1800 890 8577", href: "/contact" },
  ],
} as const;

export const COMPANY_NAV_SECTIONS: readonly ProductMenuSection[] = [
  {
    id: "about",
    eyebrow: "About us",
    groups: [
      {
        id: "about",
        title: "Who we are",
        href: "/about",
        items: [
          {
            id: "story",
            label: "Our story",
            hint: "Technology that helps operators monitor, analyse and forecast with confidence.",
            href: "/about",
          },
        ],
      },
      {
        id: "work",
        title: "How we work",
        href: "/about",
        items: COMPANY_MENU.pillars.map((pillar) => ({
          id: pillar.id,
          label: pillar.title,
          hint: pillar.body,
          href: "/about",
        })),
      },
    ],
  },
  {
    id: "connect",
    eyebrow: "Connect",
    groups: [
      {
        id: "careers",
        title: "Careers",
        href: "/careers",
        items: [
          {
            id: "careers",
            label: "Join the team",
            hint: "Open roles in engineering, delivery and support.",
            href: "/careers",
          },
        ],
      },
      {
        id: "downloads",
        title: "Downloads",
        href: "/downloads",
        items: [
          {
            id: "downloads",
            label: "Resource library",
            hint: "Brochures, datasheets and reports.",
            href: "/downloads",
          },
        ],
      },
      {
        id: "contact",
        title: "Contact",
        href: "/contact",
        items: [
          {
            id: "contact",
            label: "Talk to us",
            hint: "Noida HQ · 1800 890 8577",
            href: "/contact",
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
  items: { id: string; label: string; body: string }[];
};

export const SOLUTIONS: readonly Solution[] = [
  {
    slug: "unified-renewable-solution",
    label: "Unified Renewable Solution (URS)",
    summary: "One stack from plant control to fleet analytics.",
    description:
      "SCADA, plant control, monitoring, analytics, maintenance and storage management working as one system for utility and hybrid plants.",
    items: [
      { id: "scada", label: "SCADA", body: "Real-time supervisory control, alarms and historian for solar plants." },
      { id: "ppc", label: "PPC", body: "Power plant controller for grid-code compliant active and reactive power control." },
      { id: "cms", label: "CMS", body: "Central monitoring across sites with fleet-level KPIs and escalation." },
      { id: "advance-analytics", label: "Advance Analytics", body: "Loss attribution, baselines and performance diagnostics." },
      { id: "ams-cmms", label: "AMS/CMMS", body: "Asset and maintenance management — work orders, spares and SLAs." },
      { id: "ems-bess", label: "EMS-BESS", body: "Energy management and battery dispatch for hybrid sites." },
    ],
  },
  {
    slug: "pm-kusum",
    label: "PM KUSUM",
    summary: "Monitoring for decentralised solar under PM-KUSUM.",
    description:
      "Remote monitoring, metering and reporting for feeder-level and farm-level solar plants and solar pumps under the PM-KUSUM scheme.",
    items: [
      { id: "component-a", label: "Component A", body: "Decentralised grid-connected plants up to 2 MW." },
      { id: "component-b", label: "Component B", body: "Standalone solar agricultural pumps with RMS." },
      { id: "component-c", label: "Component C", body: "Solarisation of grid-connected pumps and feeders." },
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
      { id: "gateways", label: "IoT Gateways", body: "Edge acquisition with secure cloud forwarding." },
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

const MEGA_SOLUTION_SLUGS = [
  "unified-renewable-solution",
  "pm-kusum",
  "industrial-iot",
] as const;

function solutionMenuGroup(slug: (typeof MEGA_SOLUTION_SLUGS)[number]): ProductMenuGroup {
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
      href: `/solutions/${solution.slug}#${item.id}`,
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

export const INDUSTRIES: readonly Industry[] = [
  {
    slug: "solar",
    label: "Solar",
    summary: "Utility, C&I and rooftop PV.",
    description:
      "Bankable weather data, SCADA and analytics for plants from rooftop arrays to multi-hundred-MW parks.",
    image: unsplash("photo-1509391366360-2e959784a276"),
    products: [
      { label: "SUN-SCADA", href: "/products/sun-scada" },
      { label: "Weather Sensors", href: "/products/weather-sensors" },
      { label: "PV Analyzer", href: "/products/pv-analyzer" },
    ],
  },
  {
    slug: "energy-management",
    label: "Energy management",
    summary: "Hybrid plants, storage and site energy.",
    description:
      "Coordinate generation, load and storage with EMS and BESS software that speaks the same language as the plant.",
    image: unsplash("photo-1473341304170-971dccb5ac1e"),
    products: [
      { label: "Energy Management System", href: "/products/energy-management-system" },
      { label: "BESS", href: "/products/bess" },
      { label: "Central Monitoring", href: "/products/central-monitoring-system" },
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
      { label: "Weather Sensors", href: "/products/weather-sensors" },
      { label: "Dataloggers", href: "/products/dataloggers" },
      { label: "Central Monitoring", href: "/products/central-monitoring-system" },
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
      { label: "Weather Sensors", href: "/products/weather-sensors" },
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
      { label: "Weather Sensors", href: "/products/weather-sensors" },
      { label: "Sky Forecast", href: "/products/sky-insight" },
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
      { label: "Weather Sensors", href: "/products/weather-sensors" },
      { label: "Energy Management System", href: "/products/energy-management-system" },
      { label: "SUN-SCADA", href: "/products/sun-scada" },
    ],
  },
];

export function getIndustry(slug: string) {
  return INDUSTRIES.find((i) => i.slug === slug);
}
