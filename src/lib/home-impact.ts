/**
 * Home-page trust content (stats, clients, certifications, resources).
 * Placeholder figures/files — replace with CMS or verified data before launch.
 */

export type ImpactStat = {
  id: string;
  label: string;
  target: number;
  decimals: number;
  /** Rendered smaller, directly after the number (e.g. "+", "GW+", "%"). */
  unit: string;
  hint: string;
};

export const HOME_IMPACT_STATS: readonly ImpactStat[] = [
  {
    id: "projects",
    label: "Installed projects",
    target: 480,
    decimals: 0,
    unit: "+",
    hint: "Solar & hybrid sites equipped",
  },
  {
    id: "capacity",
    label: "Monitored capacity",
    target: 12,
    decimals: 0,
    unit: "GW+",
    hint: "Generation under live monitoring",
  },
  {
    id: "deployed",
    label: "Deployed systems",
    target: 2400,
    decimals: 0,
    unit: "+",
    hint: "Sensors, loggers & platforms live",
  },
  {
    id: "uptime",
    label: "Fleet uptime",
    target: 99.5,
    decimals: 1,
    unit: "%",
    hint: "Average monitoring availability",
  },
];

export const HOME_CLIENTS = [
  { id: "eden-renewables", name: "Eden Renewables", logo: "/clients/eden-renewables.png" },
  { id: "beximco", name: "Beximco", logo: "/clients/beximco.png" },
  { id: "juniper-green-energy", name: "Juniper Green Energy", logo: "/clients/juniper-green-energy.png" },
  { id: "kcp-solar", name: "KCP Solar", logo: "/clients/kcp-solar.png" },
  { id: "larsen-and-toubro", name: "Larsen & Toubro", logo: "/clients/larsen-and-toubro.png" },
  { id: "masdar", name: "Masdar", logo: "/clients/masdar.png" },
  { id: "ntpc-renewables", name: "NTPC Renewables", logo: "/clients/ntpc-renewables.png" },
  { id: "sterling-and-wilson", name: "Sterling & Wilson", logo: "/clients/sterling-and-wilson.png" },
  { id: "sunborne-energy", name: "Sunborne Energy", logo: "/clients/sunborne-energy.png" },
  { id: "rays-power-infra", name: "Rays Power Infra", logo: "/clients/rays-power-infra.png" },
  { id: "azure-power", name: "Azure Power", logo: "/clients/azure-power.png" },
  { id: "belectric", name: "Belectric", logo: "/clients/belectric.png" },
  { id: "edf-renewable-energy", name: "EDF Renewable Energy", logo: "/clients/edf-renewable-energy.png" },
] as const;

export type CertificationIcon =
  | "monitoring"
  | "safety"
  | "bankability"
  | "quality"
  | "oem"
  | "epc";

export const HOME_CERTIFICATIONS: readonly {
  id: string;
  code: string;
  title: string;
  blurb: string;
  icon: CertificationIcon;
}[] = [
  {
    id: "iec-61724",
    code: "IEC 61724",
    title: "PV monitoring",
    blurb: "Measurement classes & data acquisition aligned to the standard.",
    icon: "monitoring",
  },
  {
    id: "iec-61730",
    code: "IEC 61730",
    title: "Safety-minded hardware",
    blurb: "Field equipment specified for module-level safety practice.",
    icon: "safety",
  },
  {
    id: "bankability",
    code: "BANKABLE",
    title: "Investor-grade data",
    blurb: "Audit-ready datasets for lenders and technical advisors.",
    icon: "bankability",
  },
  {
    id: "iso-ready",
    code: "ISO",
    title: "Process quality",
    blurb: "Documented delivery, calibration and support discipline.",
    icon: "quality",
  },
  {
    id: "partner-oem",
    code: "OEM",
    title: "Technology partners",
    blurb: "SCADA, sensing and inverter ecosystem integrations.",
    icon: "oem",
  },
  {
    id: "partner-epc",
    code: "EPC",
    title: "EPC trusted",
    blurb: "Handover-ready packages for commissioning teams.",
    icon: "epc",
  },
];

export type ResourceKind = "PDF" | "XLSX" | "ZIP" | "DOC";

export type ResourceCategory = "Datasheets" | "Brochures" | "Reports" | "Guides";

export const RESOURCE_CATEGORIES: readonly ResourceCategory[] = [
  "Datasheets",
  "Brochures",
  "Reports",
  "Guides",
];

export type HomeResource = {
  id: string;
  title: string;
  blurb: string;
  kind: ResourceKind;
  category: ResourceCategory;
  product: string;
  size: string;
  href: string;
};

export const HOME_RESOURCES: readonly HomeResource[] = [
  {
    id: "sun-scada-ds",
    title: "SUN-SCADA datasheet",
    blurb: "Architecture, protocols, and plant fit.",
    kind: "PDF",
    category: "Datasheets",
    product: "SUN-SCADA",
    size: "2.4 MB",
    href: "/downloads",
  },
  {
    id: "weather-ds",
    title: "Weather station datasheet",
    blurb: "Sensors, mounting, and calibration notes.",
    kind: "PDF",
    category: "Datasheets",
    product: "Weather Sensors",
    size: "3.1 MB",
    href: "/downloads",
  },
  {
    id: "sky-forecast",
    title: "Sky Forecast overview",
    blurb: "Horizon forecasts for dispatch teams.",
    kind: "PDF",
    category: "Brochures",
    product: "Sky Forecast",
    size: "1.8 MB",
    href: "/downloads",
  },
  {
    id: "pv-analyzer",
    title: "PV Analyzer sample report",
    blurb: "Example diagnostics export for review.",
    kind: "XLSX",
    category: "Reports",
    product: "PV Analyzer",
    size: "640 KB",
    href: "/downloads",
  },
  {
    id: "ems-pack",
    title: "EMS + BESS reference pack",
    blurb: "Hybrid control reference materials.",
    kind: "ZIP",
    category: "Guides",
    product: "EMS · BESS",
    size: "12 MB",
    href: "/downloads",
  },
  {
    id: "integration-guide",
    title: "Integration checklist",
    blurb: "Commissioning steps for EPCs & OEMs.",
    kind: "DOC",
    category: "Guides",
    product: "All platforms",
    size: "220 KB",
    href: "/downloads",
  },
];
