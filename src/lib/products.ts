import { isHiddenProduct, visibleLinks } from "@/lib/product-visibility";

export type Product = {
  slug: string;
  title: string;
  shortTitle: string;
  blurb: string;
  description: string;
  highlights: string[];
  body: string;
  group?: "hardware" | "analytics" | "software";
};

/** Mega-menu / IA tree — supports nested drill-down. */
export type ProductNavItem = {
  id: string;
  label: string;
  subtitle?: string;
  href?: string;
  children?: ProductNavItem[];
};

const ALL_PRODUCT_NAV: ProductNavItem[] = [
  {
    id: "weather-sensors",
    label: "Weather Sensors",
    subtitle: "Weather monitoring",
    children: [
      {
        id: "weather-monitoring-station",
        label: "Weather Monitoring Station",
        href: "/products/weather-monitoring-station",
      },
    ],
  },
  {
    id: "dataloggers",
    label: "Dataloggers",
    subtitle: "Field data acquisition",
    href: "/products/dataloggers",
  },
  {
    id: "software",
    label: "Software",
    subtitle: "Platforms & apps",
    children: [
      {
        id: "sun-scada",
        label: "SUN-SCADA",
        href: "/products/sun-scada",
      },
      {
        id: "energy-management-system",
        label: "Energy Management System",
        href: "/products/ems",
      },
      {
        id: "bess",
        label: "BESS",
        href: "/products/bess",
      },
      {
        id: "central-monitoring-system",
        label: "Central Monitoring System",
        href: "/products/cms",
      },
      {
        id: "mobile-apps",
        label: "Android & iOS Application",
        href: "/products/mobile-apps",
      },
    ],
  },
  {
    id: "pv-analyzer",
    label: "PV Analyzer",
    subtitle: "I-V curve tracing",
    href: "/products/pv-analyzer",
  },
  {
    id: "sky-forecast",
    label: "Solar Forecasting",
    subtitle: "Sky imaging & forecasting",
    href: "/products/sky-forecast",
  },
];

const ALL_PRODUCTS: Product[] = [
  {
    slug: "weather-monitoring-station",
    title: "Weather Sensors | Weather Monitoring Station",
    shortTitle: "Weather Sensors",
    blurb: "Precision meteorological sensing for energy and site operations.",
    description:
      "Site-class weather monitoring stations that keep solar and outdoor operations decision-ready.",
    highlights: [
      "Irradiance, wind, temperature, and humidity packages",
      "Quality flags for operational datasets",
      "Tight integration with forecasting and SCADA",
    ],
    body: "Accurate meteorology underpins forecasting, soiling analysis, and safe site operations. Our weather monitoring stations stay calibrated and connected.",
    group: "hardware",
  },
  {
    slug: "dataloggers",
    title: "Dataloggers",
    shortTitle: "Dataloggers",
    blurb: "Reliable field data acquisition for solar and weather sites.",
    description:
      "Rugged dataloggers that collect, buffer, and forward plant and sensor measurements with operational integrity.",
    highlights: [
      "Multi-protocol sensor and meter acquisition",
      "Local buffering for intermittent connectivity",
      "Clean handoff into SCADA, analytics, and forecasting",
    ],
    body: "Heyday dataloggers keep site measurements flowing even when networks are imperfect — so operators and models work from complete data.",
    group: "hardware",
  },
  {
    slug: "pv-analyzer",
    title: "PV Analyzer",
    shortTitle: "PV Analyzer",
    blurb: "Portable I-V curve tracer for PV modules and strings.",
    description:
      "Traces I-V and P-V curves up to 1500 V and 35 A, corrects them to STC and finds underperforming modules and strings.",
    highlights: [
      "Modules and strings up to 1500 V / 35 A",
      "Automatic STC correction (IEC 60891)",
      "Cloud reports and fault diagnosis",
    ],
    body: "The PV Analyzer lets O&M teams test strings in the field and find the modules that are losing energy.",
    group: "analytics",
  },
  {
    slug: "sky-forecast",
    title: "Solar Forecasting | All-sky imager for solar power plants",
    shortTitle: "Solar Forecasting",
    blurb: "Infrared all-sky imager for cloud monitoring and solar forecasting.",
    description:
      "Captures the whole sky over the plant, day and night, and turns cloud movement into intra-hour irradiance forecasts.",
    highlights: [
      "180° infrared sky imaging, day and night",
      "Cloud cover, type, fog and cloud-base height",
      "Intra-hour solar irradiance forecasts",
    ],
    body: "Solar Forecasting watches the sky over your plant and shows what the clouds will do to output in the next hour.",
    group: "analytics",
  },
  {
    slug: "sun-scada",
    title: "SUN-SCADA",
    shortTitle: "SUN-SCADA",
    blurb: "Supervisory control and monitoring purpose-built for solar power plants.",
    description:
      "Operator-ready SCADA for solar assets — visibility, alarms, and reliable plant control.",
    highlights: [
      "Real-time inverter, string, and meter acquisition",
      "Alarm hygiene tuned for solar operations",
      "Historian-friendly data paths for reporting",
    ],
    body: "SUN-SCADA gives plant teams a clear view of performance and events so they can act quickly when production is at risk.",
    group: "software",
  },
  {
    slug: "ems",
    title: "Energy Management System",
    shortTitle: "Energy Management System",
    blurb: "Coordinate generation, load, and storage for efficient site energy use.",
    description:
      "An EMS layer that helps sites balance solar production, demand, and storage decisions in one operational view.",
    highlights: [
      "Dispatch-oriented views for solar and storage",
      "Setpoints and schedules aligned to site goals",
      "Works with SCADA, BESS, and forecasting feeds",
    ],
    body: "Our Energy Management System connects plant reality to energy decisions — so teams can optimize use without losing operational clarity.",
    group: "software",
  },
  {
    slug: "bess",
    title: "BESS",
    shortTitle: "BESS",
    blurb: "Battery energy storage system monitoring and control software.",
    description:
      "Software for BESS visibility, control, and coordination with solar and site operations.",
    highlights: [
      "State-of-charge and performance visibility",
      "Control paths coordinated with plant operations",
      "Alarm and event handling for storage assets",
    ],
    body: "Heyday BESS software keeps storage assets in the same operational language as the rest of the plant — clear, connected, and actionable.",
    group: "software",
  },
  {
    slug: "cms",
    title: "Central Monitoring System",
    shortTitle: "Central Monitoring System",
    blurb: "Multi-site oversight for fleets and regional operations centers.",
    description:
      "A central monitoring layer for teams watching many plants from one desk.",
    highlights: [
      "Fleet-level health and production views",
      "Escalation paths from site to central ops",
      "Consistent data language across plants",
    ],
    body: "The Central Monitoring System gives regional and NOC teams a single place to see what matters across the portfolio.",
    group: "software",
  },
  {
    slug: "mobile-apps",
    title: "Android & iOS Application",
    shortTitle: "Mobile Apps",
    blurb: "Field and ops access to plant status on Android and iOS.",
    description:
      "Mobile applications that keep technicians and operators connected to plant status away from the control room.",
    highlights: [
      "Live status and alarm awareness on the go",
      "Android and iOS coverage for field teams",
      "Aligned with SUN-SCADA and central monitoring data",
    ],
    body: "Heyday mobile apps extend the operational language to the field — so decisions are not stuck at a desktop.",
    group: "software",
  },
];

export function flattenProductNav(
  items: ProductNavItem[] = PRODUCT_NAV,
): ProductNavItem[] {
  const out: ProductNavItem[] = [];
  for (const item of items) {
    out.push(item);
    if (item.children?.length) {
      out.push(...flattenProductNav(item.children));
    }
  }
  return out;
}

/** Product menu tree without hidden products (product-visibility.ts). */
export const PRODUCT_NAV: ProductNavItem[] = visibleLinks(ALL_PRODUCT_NAV).map((item) =>
  item.children ? { ...item, children: visibleLinks(item.children) } : item,
);

/** Product pages the site shows; hidden products stay in ALL_PRODUCTS for later. */
export const PRODUCTS: Product[] = ALL_PRODUCTS.filter((product) => !isHiddenProduct(product.slug));
