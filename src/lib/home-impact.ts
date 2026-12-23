/**
 * Home-page trust content (stats, clients, certifications, resources).
 * Installed capacity is 45 GW+ (owner, 22 Dec 2026; `references/company.md`).
 * Other figures stay until they are replaced with verified data.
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
    label: "Installed capacity",
    target: 45,
    decimals: 0,
    unit: "GW+",
    hint: "Solar capacity equipped with our systems",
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

