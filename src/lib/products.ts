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

export const PRODUCT_NAV: ProductNavItem[] = [
  {
    id: "weather-sensors",
    label: "Weather Sensors",
    subtitle: "Weather monitoring",
    children: [
      {
        id: "weather-monitoring-station",
        label: "Weather Monitoring Station",
        href: "/products/weather-sensors",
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
        href: "/products/energy-management-system",
      },
      {
        id: "bess",
        label: "BESS",
        href: "/products/bess",
      },
      {
        id: "central-monitoring-system",
        label: "Central Monitoring System",
        href: "/products/central-monitoring-system",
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
    subtitle: "Performance diagnostics",
    href: "/products/pv-analyzer",
  },
  {
    id: "sky-forecast",
    label: "Sky Forecast",
    subtitle: "Solar forecasting",
    href: "/products/sky-insight",
  },
];

export const PRODUCTS: Product[] = [
  {
    slug: "weather-sensors",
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
    blurb: "Performance analytics that surface underperformance early.",
    description:
      "Diagnostics and baselines that separate weather noise from true plant issues.",
    highlights: [
      "String and inverter level baselines",
      "Availability and soiling oriented insights",
      "Actionable views for O&M teams",
    ],
    body: "PV Analyzer helps asset teams find losses faster and prioritize the work that recovers production.",
    group: "analytics",
  },
  {
    slug: "sky-insight",
    title: "Sky Forecast | Solar Forecasting",
    shortTitle: "Sky Forecast",
    blurb: "Solar forecasting intelligence for dispatch and planning.",
    description:
      "Short-horizon and planning forecasts grounded in site meteorology and plant context.",
    highlights: [
      "Forecast feeds for dispatch and scheduling",
      "Site-aware weather and irradiance inputs",
      "Clear confidence signals for operators",
    ],
    body: "Sky Forecast turns weather and plant context into forecasts teams can use for day-ahead and near-term decisions.",
    group: "analytics",
  },
  {
    slug: "sun-scada",
    title: "SUN-SCADA",
    shortTitle: "SUN-SCADA",
    blurb: "Supervisory control and monitoring purpose-built for solar plants.",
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
    slug: "energy-management-system",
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
    slug: "central-monitoring-system",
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

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}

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
