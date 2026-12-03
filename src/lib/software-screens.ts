/**
 * Real product screens for the SUN-SCADA software family, keyed by catalog
 * slug. Images and copy come from Heyday's own SUN-SCADA site
 * (sun-scada.com/demo); files live in public/products/software/.
 */
export type SoftwareScreen = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Short caption shown on the frame, e.g. "SCADA 01 · Live KPIs". */
  label: string;
  title: string;
  body: string;
  bullets: string[];
  device: "desktop" | "phone";
};

const S = "/products/software";

export const SOFTWARE_SCREENS: Readonly<Record<string, SoftwareScreen[]>> = {
  "sun-scada": [
    {
      src: `${S}/scada-01-live-kpis.webp`,
      width: 1024,
      height: 529,
      alt: "SUN-SCADA plant overview with live KPIs, generation charts, and equipment status",
      label: "SCADA 01 · Live KPIs",
      title: "Live KPIs the shift is judged on",
      body: "PR, availability, CUF, active power, generation trends, and equipment health on one plant overview as readings land.",
      bullets: [
        "Gauges for PR, availability, and CUF",
        "Energy and irradiance trends for the day",
        "Equipment status and weather on the same board",
      ],
      device: "desktop",
    },
    {
      src: `${S}/scada-02-inverter.webp`,
      width: 1600,
      height: 900,
      alt: "SUN-SCADA inverter performance view with live per-inverter status and power",
      label: "SCADA 02 · Inverter view",
      title: "Inverter-wise performance",
      body: "Drill into central or string inverters — live PAC, status, and string health — so a weak unit shows up before it becomes a site-level dip.",
      bullets: [
        "Central or string inverter layouts",
        "Per-inverter live power and status",
        "Jump from plant overview into the unit that needs attention",
      ],
      device: "desktop",
    },
    {
      src: `${S}/scada-03-alarms.webp`,
      width: 1600,
      height: 900,
      alt: "SUN-SCADA alarms console with severity, device context, and acknowledge actions",
      label: "SCADA 03 · Alarms",
      title: "Triage before it becomes downtime",
      body: "Threshold breaches and vendor fault codes arrive with the context needed to act or investigate later.",
      bullets: ["Info, warning, critical", "Thresholds and fault codes", "Acknowledge, then push to mobile"],
      device: "desktop",
    },
  ],
  ems: [
    {
      src: `${S}/ems-01-energy-flow.webp`,
      width: 1024,
      height: 364,
      alt: "SUN-SCADA EMS energy routing with grid, load, and battery power flows",
      label: "EMS 01 · Energy flow",
      title: "See where the energy is going",
      body: "Grid, load, and battery on one live routing board — charge, discharge, and power flows visible as readings land.",
      bullets: [
        "Live energy routing between grid, load, and battery",
        "SOC and SOH beside the flow diagram",
        "Discharge / charge state at a glance",
      ],
      device: "desktop",
    },
    {
      src: `${S}/ems-02-battery-status.webp`,
      width: 1024,
      height: 570,
      alt: "SUN-SCADA EMS battery status with SOC, SOH, and pack parameters",
      label: "EMS 02 · Battery status",
      title: "Battery status in the same console",
      body: "Pack power, voltage, cell limits, temperatures, and a full parameter table — storage health without a separate BMS portal.",
      bullets: [
        "SOC, SOH, pack power, and voltage gauges",
        "System status, cell voltages, and cabinet count",
        "Battery parameters table with last-updated stamp",
      ],
      device: "desktop",
    },
    {
      src: `${S}/ems-03-charge-limits.webp`,
      width: 1024,
      height: 192,
      alt: "SUN-SCADA EMS charge and discharge limits with headroom and backup time",
      label: "EMS 03 · Charge limits",
      title: "Charge and discharge limits",
      body: "Enable flags, max charge/discharge power, headroom, and backup time on one board so operators know what the plant can still do.",
      bullets: [
        "Charge and discharge enable status",
        "Max charge / discharge power setpoints",
        "Headroom and backup time in the same view",
      ],
      device: "desktop",
    },
  ],
  cms: [
    {
      src: `${S}/cms-01-fleet-overview.webp`,
      width: 1600,
      height: 900,
      alt: "SUN-SCADA CMS fleet overview with map, KPIs, and sites table",
      label: "CMS 01 · Fleet overview",
      title: "The whole fleet on one wall",
      body: "Capacity, active sites, open alarms, and a sites table on one control-room board — every plant without hopping vendor portals.",
      bullets: [
        "Fleet KPIs and capacity at a glance",
        "Map and site list on the same screen",
        "Status and license visibility per plant",
      ],
      device: "desktop",
    },
    {
      src: `${S}/cms-02-alarm-fleet.webp`,
      width: 1024,
      height: 575,
      alt: "SUN-SCADA CMS fleet alarm rollup with map and sites analysis",
      label: "CMS 02 · Alarm fleet",
      title: "Alarm rollup across the fleet",
      body: "Open alarms by site, critical plants called out, and the fleet map beside the sites list so the shift knows where to go first.",
      bullets: [
        "Open-alarm rollup with critical sites",
        "Fleet map next to the alarm picture",
        "Sites table with status and generation",
      ],
      device: "desktop",
    },
    {
      src: `${S}/cms-03-fleet-analytics.webp`,
      width: 1024,
      height: 587,
      alt: "SUN-SCADA CMS fleet analytics with charts, map, and sites table",
      label: "CMS 03 · Fleet analytics",
      title: "Fleet analytics the shift runs on",
      body: "Generation analysis, power and irradiance trends, and site health — SOC, alarms, and license — on one portfolio console.",
      bullets: [
        "Generation, PR, CUF, and yield trends",
        "Active power and irradiance on the same board",
        "Sites table with health, status, and license",
      ],
      device: "desktop",
    },
  ],
  "mobile-apps": [
    {
      src: `${S}/mobile-01-alarms.webp`,
      width: 590,
      height: 1222,
      alt: "SUN-SCADA mobile alarms screen with severity filters and all-clear state",
      label: "Mobile 01 · Alarms",
      title: "Alarms in your pocket",
      body: "Active and history on the phone, filtered by severity — so the person on site sees the same alarm stream without a laptop.",
      bullets: ["Active and history tabs", "Critical, warning, and info filters", "Clear state when the fleet is quiet"],
      device: "phone",
    },
    {
      src: `${S}/mobile-02-site-status.webp`,
      width: 865,
      height: 1600,
      alt: "SUN-SCADA mobile site status with KPIs and equipment online cards",
      label: "Mobile 02 · Site status",
      title: "Site status on the walk",
      body: "Open a plant and see PR, CUF, yield, and every unit online — the same live health the console is showing.",
      bullets: [
        "Performance indicators on the handset",
        "Equipment cards with online status",
        "Last-heard timestamps per device",
      ],
      device: "phone",
    },
    {
      src: `${S}/mobile-03-sites-home.webp`,
      width: 590,
      height: 1226,
      alt: "SUN-SCADA mobile home with site list, capacity summary, and navigation",
      label: "Mobile 03 · Sites home",
      title: "Built for people on site",
      body: "Search the fleet, open a plant, and keep walking — native home for O&M with capacity and generation at a glance.",
      bullets: [
        "Search sites by name or location",
        "Fleet capacity and active counts",
        "Home, alarms, and profile on the bottom bar",
      ],
      device: "phone",
    },
  ],
};

export function softwareScreens(slug: string): SoftwareScreen[] {
  return SOFTWARE_SCREENS[slug] ?? [];
}
