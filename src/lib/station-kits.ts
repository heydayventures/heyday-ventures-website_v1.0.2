/**
 * One-click kits (weather-station page, solution pages). Each adds its lines
 * to the quote list (the existing BomProvider), never to a separate cart.
 *
 * DRAFT CONTENTS: sales must confirm each kit's sensors and quantities
 * before this ships. Set `ready: false` to hide a kit while it is reviewed.
 */
export type StationKit = {
  id: string;
  title: string;
  line: string;
  ready: boolean;
  items: readonly { slug: string; quantity: number; role: string }[];
};

export const STATION_KITS: readonly StationKit[] = [
  {
    id: "utility-class-a",
    title: "IEC 61724-1 Class A utility kit",
    line: "Class A irradiance in two planes, module and ambient temperature, soiling.",
    ready: true,
    items: [
      { slug: "smp-10x", quantity: 2, role: "GHI and POA irradiance" },
      { slug: "hs-mts0012", quantity: 2, role: "Module temperature" },
      { slug: "ta-ext-rs485-mb", quantity: 1, role: "Ambient temperature" },
      { slug: "3s-sms-mb", quantity: 1, role: "Soiling" },
      { slug: "hs-dl-370-pro", quantity: 1, role: "Datalogger" },
    ],
  },
  {
    id: "ci-standard",
    title: "C&I standard kit",
    line: "Plane-of-array irradiance with module and ambient temperature.",
    ready: true,
    items: [
      { slug: "smp-10-a", quantity: 1, role: "POA irradiance (4–20 mA)" },
      { slug: "hs-mts0012", quantity: 1, role: "Module temperature" },
      { slug: "ta-ext-rs485-mb", quantity: 1, role: "Ambient temperature" },
      { slug: "hs-dl-370-pro-analog", quantity: 1, role: "Datalogger with analog inputs" },
    ],
  },
];

/**
 * PM-KUSUM kits for one Component A or C-FLS solar power plant
 * (/solutions/pm-kusum). DRAFT: sales to confirm sensors and quantities
 * against current state tenders before go-live.
 */
const PM_KUSUM_WMS = [
  { slug: "smp-10x", quantity: 1, role: "Plane-of-array irradiance (Class A, RS-485)" },
  { slug: "hs-mts0012", quantity: 1, role: "Module temperature" },
  { slug: "hs-athb009", quantity: 1, role: "Ambient temperature, humidity and pressure" },
  { slug: "hs-uan009", quantity: 1, role: "Wind speed and direction" },
  { slug: "hs-dl-370-pro", quantity: 1, role: "Data logger" },
] as const;

export const SOLUTION_KITS: readonly StationKit[] = [
  {
    id: "pm-kusum-wms",
    title: "PM-KUSUM weather station kit",
    line: "Weather monitoring for one plant: irradiance in the plane of the modules, module and ambient temperature, wind, and the logger.",
    ready: true,
    items: PM_KUSUM_WMS,
  },
  {
    id: "pm-kusum-wms-scada",
    title: "PM-KUSUM weather station + SCADA kit",
    line: "The weather station kit plus SUN-SCADA for the plant and SUN-CMS to see all your PM-KUSUM plants in one view.",
    ready: true,
    items: [
      ...PM_KUSUM_WMS,
      { slug: "sun-scada", quantity: 1, role: "Plant SCADA" },
      { slug: "cms", quantity: 1, role: "Portfolio monitoring" },
    ],
  },
];

export function solutionKits(ids: readonly string[]) {
  return ids
    .map((id) => SOLUTION_KITS.find((kit) => kit.id === id))
    .filter((kit): kit is StationKit => Boolean(kit && kit.ready));
}
