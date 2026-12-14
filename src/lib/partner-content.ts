/**
 * Long-form content for the partner device pages, adapted from
 * heyday-ventures.com (E-1500 and Sky InSight product pages).
 * Only details the source pages state are used; anything else is
 * "on request" rather than guessed.
 */
export type PartnerContent = {
  fullName: string;
  /** What the device is, as a tag (e.g. "I-V curve tracer"). */
  kind: string;
  /** Three headline figures for the hero, like the sensor pages. */
  headline: readonly { value: string; label: string }[];
  overview: string;
  features: readonly { title: string; body: string }[];
  howItWorks?: readonly string[];
  applications: readonly string[];
};

export const PARTNER_CONTENT: Readonly<Record<string, PartnerContent>> = {
  "pv-analyzer": {
    fullName: "Entec E-1500 Smart I-V Curve Tracer",
    kind: "I-V curve tracer",
    headline: [
      { value: "1500 V", label: "Max voltage" },
      { value: "35 A", label: "Max current" },
      { value: "30–200 ms", label: "Per trace" },
    ],
    overview:
      "A compact, lightweight and fast I-V curve tracer for testing PV modules and strings in the field. It traces the I-V and P-V curves, corrects them to standard test conditions and syncs every test to the cloud for reports and fault diagnosis.",
    features: [
      { title: "Up to 1500 V and 35 A", body: "Tests modules and full strings on modern 1500 V plants." },
      { title: "30–200 ms per trace", body: "Typical measurement time, so a technician moves through strings quickly." },
      {
        title: "Wireless irradiance and temperature",
        body: "The E-Sens sensor sends irradiance and temperature over 100+ m, and the E-Temp infrared thermometer reads module temperature.",
      },
      { title: "Automatic STC correction", body: "Results are extrapolated to standard test conditions per IEC 60891." },
      { title: "Barcode traceability", body: "Scan the module barcode so every curve is tied to the right module." },
      {
        title: "Cloud reports",
        body: "Wi-Fi sync with PVET servers generates reports automatically, keeps test history and supports advanced fault diagnosis.",
      },
    ],
    applications: [
      "Solar plant O&M",
      "Commissioning new PV installations",
      "Quality control and audits",
      "Module and string acceptance testing",
      "Utility-scale and commercial plants",
      "Bifacial PV installations",
    ],
  },
  "sky-forecast": {
    fullName: "Reuniwatt Sky InSight™ infrared all-sky imager",
    kind: "All-sky imager",
    headline: [
      { value: "180°", label: "Field of view" },
      { value: "24/7", label: "Day and night" },
      { value: "Intra-hour", label: "Forecasts" },
    ],
    overview:
      "A patented infrared all-sky imager that observes and forecasts cloud cover and sky conditions in real time, day and night. Reuniwatt supplies the hardware, software and data services as one solution, built for outdoor use in harsh climates.",
    features: [
      { title: "24/7 observation", body: "Infrared imaging keeps working at night, not only in daylight." },
      { title: "Cloud intelligence", body: "Cloud type classification, fog detection and cloud-base height." },
      { title: "Better near the sun", body: "Improved circumsolar detection, where visible-light cameras are blinded." },
      {
        title: "Intra-hour forecasts",
        body: "Paired with Reuniwatt InstaCast™, cloud motion becomes an intra-hour solar irradiance forecast.",
      },
      { title: "All-in-one unit", body: "Data acquisition and transmission are built into the imager." },
      { title: "Built for the field", body: "Designed for outdoor service in harsh climates." },
    ],
    howItWorks: [
      "An infrared camera films a hemispherical mirror, seeing the whole cloud ceiling across 180°, about a 2 km radius.",
      "The image becomes a map of sky temperature, from which cloud cover, cloud type, fog and cloud-base height are derived.",
      "A solar reference cell, a thermometer and a humidity sensor inside the unit add ground truth to every reading.",
      "InstaCast™ follows how the clouds move and forecasts the irradiance at your plant for the coming hour.",
    ],
    applications: ["Solar power plants", "PV plants", "Microgrids", "Weather monitoring", "Research institutes"],
  },
};
