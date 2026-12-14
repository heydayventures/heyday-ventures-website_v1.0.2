/**
 * One-click weather-station kits on the WMS page. Each adds its lines to the
 * quote list (the existing BomProvider), never to a separate cart.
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
      { slug: "rs-mts009", quantity: 2, role: "Module temperature" },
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
      { slug: "rs-mts009", quantity: 1, role: "Module temperature" },
      { slug: "ta-ext-rs485-mb", quantity: 1, role: "Ambient temperature" },
      { slug: "hs-dl-370-pro-analog", quantity: 1, role: "Datalogger with analog inputs" },
    ],
  },
];
