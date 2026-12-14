import type { WmsIconKind } from "@/components/marketing/catalog/WmsIcon";

/**
 * The weather station's measurements, in mast order. Each one's id is the
 * catalog sub-discipline of its sensors (so DHI lists only "dhi" products).
 */
export type WmsMeasurement = {
  id: WmsIconKind;
  label: string;
  name: string;
  measures: string;
  onSite: string;
  /** What plants use the reading for, as short tags. */
  uses: readonly string[];
};

export const WMS_MEASUREMENTS: readonly WmsMeasurement[] = [
  {
    id: "pyranometer",
    label: "Pyranometer",
    name: "Pyranometers (GHI / GTI)",
    measures: "Global irradiance, flat on the mast (GHI) and tilted in the plane of the modules (GTI / POA).",
    onSite: "The reference for performance ratio and expected-energy models; the tilted unit shows what the array actually receives.",
    uses: ["Performance ratio", "Expected-energy models", "IEC 61724-1 monitoring"],
  },
  {
    id: "dhi",
    label: "DHI",
    name: "DHI pyranometer",
    measures: "Diffuse irradiance from the sky, read by a pyranometer under a shadow ring that blocks the direct sun.",
    onSite: "Splits diffuse from direct light for bifacial and tracker yield models, and cross-checks the GHI reading.",
    uses: ["Bifacial yield models", "Diffuse / direct split", "GHI cross-check"],
  },
  {
    id: "dni",
    label: "DNI",
    name: "DNI pyrheliometer",
    measures: "Direct-beam irradiance from the sun's disc, on a tracker that follows the sun.",
    onSite: "Needed for tracker and bankability studies; with GHI and DHI it closes the irradiance balance.",
    uses: ["Tracker plants", "Bankability studies", "Irradiance balance"],
  },
  {
    id: "cloud-cover",
    label: "Cloud cover",
    name: "Cloud cover sensor",
    measures: "How much of the sky is covered by cloud, from a sky-facing imager.",
    onSite: "Explains sudden drops in output and feeds short-term irradiance forecasts for dispatch.",
    uses: ["Short-term forecasts", "Dispatch planning", "Explaining output dips"],
  },
  {
    id: "rain",
    label: "Rain",
    name: "Rain gauge",
    measures: "Rainfall, counted by a tipping bucket.",
    onSite: "Shows when rain has cleaned the modules, so cleaning crews go out only when it pays.",
    uses: ["Cleaning schedules", "Soiling models", "Site weather records"],
  },
  {
    id: "module-temp",
    label: "Module temp",
    name: "Module temperature",
    measures: "Back-of-module temperature, close to the cell temperature.",
    onSite: "Temperature-corrects the performance ratio and flags modules running hotter than their neighbours.",
    uses: ["Temperature-corrected PR", "Hot-module alerts", "Degradation tracking"],
  },
  {
    id: "ambient-temp",
    label: "Ambient temp",
    name: "Ambient temperature & RH",
    measures: "Air temperature and relative humidity, inside a radiation shield.",
    onSite: "An input to expected-power models and a check on inverter derating in hot weather.",
    uses: ["Expected-power models", "Inverter derating checks", "Humidity alarms"],
  },
  {
    id: "soiling",
    label: "Soiling",
    name: "Soiling sensor",
    measures: "Energy lost to dust, by comparing a clean reference cell with a soiled one.",
    onSite: "Tells O&M when a cleaning cycle will recover more energy than it costs.",
    uses: ["Cleaning ROI", "Soiling ratio (IEC 61724-1)", "O&M planning"],
  },
];

export function wmsMeasurement(id: string | undefined) {
  return WMS_MEASUREMENTS.find((item) => item.id === id);
}
