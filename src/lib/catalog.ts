import { datasheetUrlFor } from "@/lib/datasheets";
import { isHiddenProduct } from "@/lib/product-visibility";

/** "PARTNER" is the database enum value of the field-instruments category (kept to avoid a migration). */
export type ProductArchetype = "WMS" | "DATALOGGER" | "SOFTWARE" | "PARTNER";

export type CatalogCategory = {
  slug: string;
  title: string;
  summary: string;
  archetype: ProductArchetype;
  sortOrder: number;
};

export type CatalogProduct = {
  slug: string;
  categorySlug: string;
  name: string;
  sku: string;
  manufacturer: string;
  isInHouse: boolean;
  subDiscipline: string;
  summary: string;
  specs: Record<string, string>;
  protocolBadges: string[];
  stages: Record<string, unknown> | null;
  datasheetUrl: string | null;
  sortOrder: number;
  published: boolean;
};

const CONFIRM = "Confirm on datasheet";

export const CATALOG_CATEGORIES: readonly CatalogCategory[] = [
  {
    slug: "weather-monitoring-station",
    title: "Weather Monitoring Station",
    summary:
      "Sensors for irradiance, wind, rain, module and ambient temperature, humidity, pressure and soiling.",
    archetype: "WMS",
    sortOrder: 0,
  },
  {
    slug: "dataloggers",
    title: "Dataloggers and gateways",
    summary:
      "Heyday data loggers and industrial gateways: isolated RS-485, analog inputs, edge I/O and secure cloud uplink.",
    archetype: "DATALOGGER",
    sortOrder: 1,
  },
  {
    slug: "software",
    title: "Software platforms",
    summary: "Plant, fleet, energy and storage software. Each platform has its own page.",
    archetype: "SOFTWARE",
    sortOrder: 2,
  },
  {
    // Slug kept from the database; the page lives at /products/field-instruments.
    slug: "partner-instruments",
    title: "PV analyzer and sky monitoring",
    summary: "Heyday field instruments: a portable PV analyzer for I-V curve tracing and an all-sky imager for cloud monitoring and solar forecasting.",
    archetype: "PARTNER",
    sortOrder: 3,
  },
];

function product(
  input: Omit<CatalogProduct, "datasheetUrl" | "published" | "stages"> & {
    stages?: Record<string, unknown> | null;
  },
): CatalogProduct {
  return {
    ...input,
    datasheetUrl: datasheetUrlFor(input.slug),
    published: true,
    stages: input.stages ?? null,
  };
}

const PYRANOMETER_ROWS: ReadonlyArray<
  readonly [slug: string, sku: string, isoClass: string, output: string, badges: readonly string[]]
> = [
  ["smp-10-a", "SMP 10-A", "Class A", "4–20 mA", ["4–20mA", "ISO 9060:2018 Class A"]],
  ["smp-10-v", "SMP 10-V", "Class A", "Voltage", ["ISO 9060:2018 Class A"]],
  ["smp-10x", "SMP 10X", "Class A", "RS-485 Modbus", ["Modbus RTU", "ISO 9060:2018 Class A"]],
  ["smp-3", "SMP 3", "Class C", "Analog", ["ISO 9060:2018 Class C"]],
  ["smp-12", "SMP 12", "Class A", "Analog / digital — confirm variant", ["ISO 9060:2018 Class A"]],
  ["smp-22-a", "SMP 22-A", "Class A", "Analog", ["ISO 9060:2018 Class A"]],
  ["pr1-v", "PR1-V", CONFIRM, "Voltage", []],
];

const pyranometers: CatalogProduct[] = PYRANOMETER_ROWS.map(
  ([slug, sku, isoClass, output, badges], index) =>
  product({
    slug,
    categorySlug: "weather-monitoring-station",
    name: sku,
    sku,
    manufacturer: "Kipp & Zonen",
    isInHouse: false,
    subDiscipline: "pyranometer",
    summary: `Kipp & Zonen pyranometer ${sku} for GHI or plane-of-array irradiance.`,
    specs: {
      "ISO 9060 class": isoClass,
      "Output interface": output,
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      "Heating / ventilation": CONFIRM,
    },
    protocolBadges: [...badges],
    sortOrder: index,
  }),
);

const wmsRest: CatalogProduct[] = [
  product({
    slug: "csd3",
    categorySlug: "weather-monitoring-station",
    name: "CSD3",
    sku: "CSD3",
    manufacturer: "Kipp & Zonen",
    isInHouse: false,
    subDiscipline: "dni",
    summary: "Kipp & Zonen CSD3 sunshine-duration sensor used as the direct-beam input.",
    specs: {
      "ISO 9060 class": "Not an ISO 9060 pyranometer",
      "Output interface": CONFIRM,
      "Measurement range": "Sunshine duration / direct-beam threshold",
      Accuracy: CONFIRM,
      "Heating / ventilation": CONFIRM,
    },
    protocolBadges: [],
    sortOrder: 20,
  }),
  product({
    slug: "hs-rf009",
    categorySlug: "weather-monitoring-station",
    name: "HS-RF009",
    sku: "HS-RF009",
    manufacturer: "Heysense",
    isInHouse: true,
    subDiscipline: "rain",
    summary: "Heysense tipping-bucket rain gauge for plant weather stations.",
    specs: {
      "ISO 9060 class": "Not applicable",
      "Output interface": "Pulse",
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      "Heating / ventilation": CONFIRM,
    },
    protocolBadges: [],
    sortOrder: 30,
  }),
  product({
    slug: "meteorain",
    categorySlug: "weather-monitoring-station",
    name: "MeteoRain",
    sku: "MeteoRain",
    manufacturer: "Barani",
    isInHouse: false,
    subDiscipline: "rain",
    summary: "Barani MeteoRain gauge. The exact 200 or 400 variant is confirmed on the datasheet.",
    specs: {
      "ISO 9060 class": "Not applicable",
      "Output interface": "Pulse",
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      "Heating / ventilation": CONFIRM,
    },
    protocolBadges: [],
    sortOrder: 31,
  }),
  product({
    slug: "hs-mts009",
    categorySlug: "weather-monitoring-station",
    name: "HS-MTS009",
    sku: "HS-MTS009",
    manufacturer: "Heysense",
    isInHouse: true,
    subDiscipline: "module-temp",
    summary: "Heysense module-temperature sensor for the back of the PV module.",
    specs: {
      "ISO 9060 class": "Not applicable",
      "Output interface": CONFIRM,
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      "Heating / ventilation": "Not applicable",
    },
    protocolBadges: ["PT100"],
    sortOrder: 50,
  }),
  product({
    slug: "hs-mts0010",
    categorySlug: "weather-monitoring-station",
    name: "HS-MTS0010",
    sku: "HS-MTS0010",
    manufacturer: "Heysense",
    isInHouse: true,
    subDiscipline: "module-temp",
    summary: "Heysense module-temperature sensor, companion to HS-MTS009.",
    specs: {
      "ISO 9060 class": "Not applicable",
      "Output interface": CONFIRM,
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      "Heating / ventilation": "Not applicable",
    },
    protocolBadges: ["PT100"],
    sortOrder: 51,
  }),
  product({
    slug: "ta-pt100",
    categorySlug: "weather-monitoring-station",
    name: "TA-PT100",
    sku: "TA-PT100",
    manufacturer: "Ingenieurbüro",
    isInHouse: false,
    subDiscipline: "module-temp",
    summary: "Ingenieurbüro PT100 module-temperature sensor.",
    specs: {
      "ISO 9060 class": "Not applicable",
      "Output interface": "PT100",
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      "Heating / ventilation": "Not applicable",
    },
    protocolBadges: ["PT100"],
    sortOrder: 52,
  }),
  product({
    slug: "ta-ext-rs485-mb",
    categorySlug: "weather-monitoring-station",
    name: "TA-ext-RS485-MB",
    sku: "TA-ext-RS485-MB",
    manufacturer: "Ingenieurbüro",
    isInHouse: false,
    subDiscipline: "ambient-temp",
    summary: "Ambient air-temperature sensor with a Modbus RTU output.",
    specs: {
      "ISO 9060 class": "Not applicable",
      "Output interface": "RS-485 Modbus",
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      "Heating / ventilation": CONFIRM,
    },
    protocolBadges: ["Modbus RTU"],
    sortOrder: 60,
  }),
  product({
    slug: "3s-sms-mb-m",
    categorySlug: "weather-monitoring-station",
    name: "3S-SMS-MB-M",
    sku: "3S-SMS-MB-M",
    manufacturer: "Heysense",
    isInHouse: true,
    subDiscipline: "soiling",
    summary: "Heysense soiling sensor, Modbus variant. The -M distinction is confirmed on the datasheet.",
    specs: {
      "ISO 9060 class": "Not applicable",
      "Output interface": "RS-485 Modbus",
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      "Heating / ventilation": CONFIRM,
    },
    protocolBadges: ["Modbus RTU"],
    sortOrder: 70,
  }),
  product({
    slug: "3s-sms-mb",
    categorySlug: "weather-monitoring-station",
    name: "3S-SMS-MB",
    sku: "3S-SMS-MB",
    manufacturer: "Heysense",
    isInHouse: true,
    subDiscipline: "soiling",
    summary: "Heysense soiling sensor with a Modbus output.",
    specs: {
      "ISO 9060 class": "Not applicable",
      "Output interface": "RS-485 Modbus",
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      "Heating / ventilation": CONFIRM,
    },
    protocolBadges: ["Modbus RTU"],
    sortOrder: 71,
  }),
  // From the December 2026 brochure.
  product({
    slug: "razon-plus",
    categorySlug: "weather-monitoring-station",
    name: "RaZON+",
    sku: "RaZON+",
    manufacturer: "Kipp & Zonen",
    isInHouse: false,
    subDiscipline: "dhi",
    summary:
      "Kipp & Zonen RaZON+ solar radiation system: measures the components of solar irradiance, direct (DNI) and diffuse (DHI), for solar resource assessment and performance analysis.",
    specs: {
      Measurement: "Solar radiation: direct (DNI) and diffuse (DHI) irradiance",
      "Output interface": CONFIRM,
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
    },
    protocolBadges: [],
    sortOrder: 25,
  }),
  product({
    slug: "hs-rf010",
    categorySlug: "weather-monitoring-station",
    name: "HS-RF010",
    sku: "HS-RF010",
    manufacturer: "Heysense",
    isInHouse: true,
    subDiscipline: "rain",
    summary:
      "Heysense high-precision dual tipping-bucket rain gauge with an RS-485 Modbus output, for weather stations and solar power plants.",
    specs: {
      Measurement: "Rainfall, dual tipping bucket",
      "Output interface": "RS-485 Modbus",
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      Certification: "CE",
    },
    protocolBadges: ["Modbus RTU"],
    sortOrder: 32,
  }),
  product({
    slug: "hs-mts0012",
    categorySlug: "weather-monitoring-station",
    name: "HS-MTS0012",
    sku: "HS-MTS0012",
    manufacturer: "Heysense",
    isInHouse: true,
    subDiscipline: "module-temp",
    summary:
      "Heysense precision back-of-module temperature sensor: accurate, consistent module temperature for PV performance monitoring, and easy to install.",
    specs: {
      Measurement: "Back-surface temperature of the PV module",
      "Output interface": CONFIRM,
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      Certification: "CE",
    },
    protocolBadges: [],
    sortOrder: 54,
  }),
  product({
    slug: "hs-athb009",
    categorySlug: "weather-monitoring-station",
    name: "HS-ATHB009",
    sku: "HS-ATHB009",
    manufacturer: "Heysense",
    isInHouse: true,
    subDiscipline: "ambient-temp",
    summary:
      "Heysense ambient temperature, humidity and air pressure sensor in a radiation shield, for weather stations and solar power plant performance analysis.",
    specs: {
      Measurement: "Ambient temperature, relative humidity and air pressure",
      "Output interface": CONFIRM,
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      Certification: "CE",
    },
    protocolBadges: [],
    sortOrder: 61,
  }),
  product({
    slug: "hs-dust",
    categorySlug: "weather-monitoring-station",
    name: "HS-DUST",
    sku: "HS-DUST",
    manufacturer: "Heysense",
    isInHouse: true,
    subDiscipline: "soiling",
    summary:
      "Heysense soiling station (traditional type): measures dust build-up on PV modules and the energy it costs, so you can quantify soiling losses and time cleaning.",
    specs: {
      Measurement: "Soiling: dust accumulation and performance loss",
      "Output interface": CONFIRM,
      Accuracy: CONFIRM,
      Certification: "CE",
    },
    protocolBadges: [],
    sortOrder: 72,
  }),
  product({
    slug: "hs-uan009",
    categorySlug: "weather-monitoring-station",
    name: "HS-UAN009",
    sku: "HS-UAN009",
    manufacturer: "Heysense",
    isInHouse: true,
    subDiscipline: "wind",
    summary:
      "Heysense compact weatherproof anemometer: wind speed and wind direction in one unit, for real-time monitoring at solar power plants and weather stations.",
    specs: {
      Measurement: "Wind speed and wind direction",
      "Output interface": CONFIRM,
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
    },
    protocolBadges: [],
    sortOrder: 80,
  }),
  product({
    slug: "hs-an009",
    categorySlug: "weather-monitoring-station",
    name: "HS-AN009",
    sku: "HS-AN009",
    manufacturer: "Heysense",
    isInHouse: true,
    subDiscipline: "wind",
    summary:
      "Heysense cup anemometer with wind vane: high-accuracy wind speed and direction for outdoor monitoring at solar power plants and weather stations.",
    specs: {
      Measurement: "Wind speed (cups) and wind direction (vane)",
      "Output interface": CONFIRM,
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
    },
    protocolBadges: [],
    sortOrder: 81,
  }),
  product({
    slug: "pccd",
    categorySlug: "weather-monitoring-station",
    name: "PCCD",
    sku: "PCCD",
    manufacturer: "Optical Sensor Sweden",
    isInHouse: false,
    subDiscipline: "cloud-cover",
    summary:
      "Passive Cloud Cover Detector by Optical Sensor Sweden AB: measures the cloud cover factor, the fraction of the sky covered by cloud, day and night, from the weather station.",
    specs: {
      Measurement: "Cloud cover factor (fraction of the sky covered by cloud)",
      Operation: "24 hours, day and night",
      "Output interface": CONFIRM,
      Accuracy: CONFIRM,
    },
    protocolBadges: [],
    sortOrder: 90,
  }),
];

const loggers: CatalogProduct[] = [
  product({
    slug: "hs-dl-370-pro",
    categorySlug: "dataloggers",
    name: "HS-DL Pro",
    sku: "HS-DL Pro",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "logger",
    summary: "In-house logger with isolated RS-485 banks, uplink and local store-and-forward.",
    specs: {
      "RS-485": "4× isolated",
      "Analog inputs": "None on this variant",
      Uplink: "Ethernet / 4G",
      Buffer: "Local store-and-forward",
    },
    protocolBadges: ["Modbus RTU", "Modbus TCP/IP"],
    stages: {
      ports: ["4× isolated RS-485", "Ethernet", "4G uplink", "Store-and-forward"],
    },
    sortOrder: 0,
  }),
  product({
    slug: "hs-dl-370-pro-analog",
    categorySlug: "dataloggers",
    name: "HS-DL Pro with Analog",
    sku: "HS-DL Pro with Analog",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "logger",
    summary: "HS-DL Pro plus analog input channels for 4–20 mA and voltage sensors.",
    specs: {
      "RS-485": "4× isolated",
      "Analog inputs": "AI channels — confirm count on datasheet",
      Uplink: "Ethernet / 4G",
      Buffer: "Local store-and-forward",
    },
    protocolBadges: ["Modbus RTU", "Modbus TCP/IP", "4–20mA"],
    stages: {
      ports: ["4× isolated RS-485", "Analog AI", "Ethernet", "4G uplink", "Store-and-forward"],
    },
    sortOrder: 1,
  }),
  product({
    slug: "hs-dl-330",
    categorySlug: "dataloggers",
    name: "HS-DL 4X RS485",
    sku: "HS-DL 4X RS485",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "logger",
    summary: "In-house logger built around four RS-485 channels.",
    specs: {
      "RS-485": "4×",
      "Analog inputs": CONFIRM,
      Uplink: CONFIRM,
      Buffer: CONFIRM,
    },
    protocolBadges: ["Modbus RTU"],
    stages: {
      ports: ["4× RS-485"],
    },
    sortOrder: 2,
  }),
  // From the December 2026 brochure.
  product({
    slug: "hs-dl-edge",
    categorySlug: "dataloggers",
    name: "HS-DL Edge",
    sku: "HS-DL Edge",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "logger",
    summary:
      "Modular edge data logger for industrial monitoring and automation: flexible connectivity and I/O, easy system integration and reliable data acquisition.",
    specs: {
      Architecture: "Modular",
      "RS-485": CONFIRM,
      "Analog inputs": CONFIRM,
      Uplink: CONFIRM,
      Certification: "CE, RoHS",
    },
    protocolBadges: [],
    sortOrder: 3,
  }),
  product({
    slug: "hs-dl-x",
    categorySlug: "dataloggers",
    name: "HS-DL X",
    sku: "HS-DL X",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "logger",
    summary:
      "Industrial communication gateway: reliable data exchange between field devices and monitoring systems, with support for industrial protocols.",
    specs: {
      Role: "Industrial communication gateway",
      "RS-485": CONFIRM,
      Uplink: CONFIRM,
      Certification: "CE, RoHS",
    },
    protocolBadges: [],
    sortOrder: 4,
  }),
  product({
    slug: "hs-dl-lite",
    categorySlug: "dataloggers",
    name: "HS-DL Lite",
    sku: "HS-DL Lite",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "logger",
    summary:
      "Industrial gateway that connects legacy and modern equipment, sends data securely to cloud systems and supports remote equipment monitoring.",
    specs: {
      Role: "Industrial IoT gateway",
      Architecture: "Modular",
      Uplink: "Secure cloud connection",
      Certification: "CE, RoHS",
    },
    protocolBadges: [],
    sortOrder: 5,
  }),
];

const software: CatalogProduct[] = [
  product({
    slug: "sun-scada",
    categorySlug: "software",
    name: "SUN-SCADA",
    sku: "SUN-SCADA",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "platform",
    summary: "Supervisory control for a solar power plant: SLD, strings and grid-code power control.",
    specs: {
      Deployment: "On-prem IPC / private cloud / hybrid",
      Polling: "1 s",
    },
    protocolBadges: ["Modbus TCP/IP", "IEC 61850", "OPC UA", "IEC 60870-5-104"],
    stages: {
      tabs: [
        { id: "sld", label: "SLD" },
        { id: "strings", label: "String matrix" },
        { id: "ppc", label: "Grid-code PPC" },
      ],
    },
    sortOrder: 0,
  }),
  product({
    slug: "cms",
    categorySlug: "software",
    name: "Central Monitoring System",
    sku: "SUN-CMS",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "platform",
    summary: "Fleet monitoring for many plants from one operations desk.",
    specs: {
      Deployment: "Private cloud / hybrid",
      Scope: "Multi-site",
    },
    protocolBadges: ["MQTT", "OPC UA", "Modbus TCP/IP"],
    stages: {
      tabs: [
        { id: "fleet", label: "Fleet health" },
        { id: "alarms", label: "Alarm escalation" },
        { id: "kpis", label: "Portfolio KPIs" },
      ],
    },
    sortOrder: 1,
  }),
  product({
    slug: "ems",
    categorySlug: "software",
    name: "Energy Management System",
    sku: "SUN-EMS",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "platform",
    summary: "Dispatch of generation, load and storage against a schedule and a forecast.",
    specs: {
      Deployment: "On-prem IPC / hybrid",
      Scope: "Site energy balance",
    },
    protocolBadges: ["Modbus TCP/IP", "IEC 61850", "MQTT"],
    stages: {
      tabs: [
        { id: "dispatch", label: "Dispatch" },
        { id: "schedule", label: "Schedule" },
        { id: "forecast", label: "Forecast feed" },
      ],
    },
    sortOrder: 2,
  }),
  product({
    slug: "bess",
    categorySlug: "software",
    name: "Battery Energy Storage System",
    sku: "BESS",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "platform",
    summary: "Rack state, thermal supervision and peak-shaving schedules for storage.",
    specs: {
      Deployment: "On-prem IPC / hybrid",
      Scope: "Storage asset",
    },
    protocolBadges: ["Modbus TCP/IP", "IEC 61850", "MQTT"],
    stages: {
      tabs: [
        { id: "soc", label: "Rack SOC/SOH" },
        { id: "thermal", label: "Thermal / HVAC" },
        { id: "peak", label: "Peak-shaving schedule" },
      ],
    },
    sortOrder: 3,
  }),
  product({
    slug: "mobile-apps",
    categorySlug: "software",
    name: "Android & iOS Application",
    sku: "Mobile",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "platform",
    summary: "Field status and alarms on Android and iOS, fed by SUN-SCADA and CMS.",
    specs: {
      Deployment: "Companion to SUN-SCADA / CMS",
      Scope: "Field technicians",
    },
    protocolBadges: ["MQTT"],
    stages: {
      tabs: [{ id: "field", label: "Field status" }],
    },
    sortOrder: 4,
  }),
];

/** Heyday field instruments (the database category keeps its old "partner-instruments" slug). */
const instruments: CatalogProduct[] = [
  product({
    slug: "pv-analyzer",
    categorySlug: "partner-instruments",
    name: "PV Analyzer",
    sku: "PV Analyzer",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "iv-curve",
    summary:
      "Portable PV analyzer for I-V curve tracing: tests modules and strings up to 1500 V and 35 A in 30–200 ms, with automatic correction to standard test conditions (IEC 60891).",
    specs: {
      "Maximum voltage": "1500 V",
      "Maximum current": "35 A",
      "Measurement time": "30–200 ms (typical)",
      "Irradiance sensor": "Wireless irradiance and temperature sensor, 100+ m range",
      Temperature: "Infrared thermometer",
      "STC correction": "Automatic extrapolation to IEC 60891",
      "Module ID": "Barcode reader",
      Data: "Wi-Fi sync to the cloud: reports, history, fault diagnosis",
      Carry: "Rugged field case",
    },
    protocolBadges: [],
    sortOrder: 0,
  }),
  product({
    slug: "sky-forecast",
    categorySlug: "partner-instruments",
    name: "Solar Forecasting",
    sku: "Solar Forecasting",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "forecast",
    summary:
      "Infrared all-sky imager for cloud observation and solar forecasting: tracks cloud cover day and night and feeds intra-hour irradiance forecasts.",
    specs: {
      Imaging: "Infrared camera over a hemispherical mirror",
      "Field of view": "180° (about 2 km radius of sky)",
      Operation: "24/7, day and night",
      "Embedded sensors": "Solar reference cell, thermometer, humidity sensor",
      "Cloud outputs": "Cloud cover, cloud type, fog, cloud-base height",
      Forecasting: "Intra-hour solar irradiance forecasts",
      Data: "Acquisition and transmission built in",
    },
    protocolBadges: ["MQTT"],
    sortOrder: 1,
  }),
];

export const CATALOG_PRODUCTS: readonly CatalogProduct[] = [
  ...pyranometers,
  ...wmsRest,
  ...loggers,
  ...software,
  ...instruments,
];

/** The catalog as the site shows it: hidden products (product-visibility.ts) left out. */
export function staticCatalog() {
  return {
    categories: CATALOG_CATEGORIES.map((category) => ({
      ...category,
      products: CATALOG_PRODUCTS.filter(
        (item) => item.categorySlug === category.slug && !isHiddenProduct(item.slug),
      ),
    })),
  };
}

export function findCatalogProduct(ref: string) {
  return CATALOG_PRODUCTS.find((item) => item.slug === ref);
}

/** Category pages for the station and loggers; each platform keeps its own slug. */
/**
 * Categories that have a dedicated page. Choosing one of these anywhere on the
 * products hub opens that page instead of filtering the grid.
 */
export const CATEGORY_PAGE: Readonly<Record<string, string>> = {
  "weather-monitoring-station": "/products/weather-monitoring-station",
  dataloggers: "/products/dataloggers",
  software: "/products/software",
  "partner-instruments": "/products/field-instruments",
};

/** Weather-station sensors each have their own page under /products/sensors. */
export function isSensor(product: { categorySlug: string }) {
  return product.categorySlug === "weather-monitoring-station";
}

/**
 * The one place product URLs are built. Hub cards, the command palette, the
 * quote drawer, site search and the sitemap all link through this.
 */
export function catalogProductHref(product: {
  slug: string;
  categorySlug: string;
  subDiscipline?: string;
}) {
  if (isSensor(product)) return `/products/sensors/${product.slug}`;
  if (product.categorySlug === "dataloggers") return `/products/dataloggers/${product.slug}`;
  return `/products/${product.slug}`;
}

/** The sensor cards page for one weather-station measurement. */
export function sensorDisciplineHref(subDiscipline: string) {
  return `/products/sensors?type=${encodeURIComponent(subDiscipline)}`;
}

/** Plain-language name of each weather-station discipline. */
export const DISCIPLINE_LABEL: Readonly<Record<string, string>> = {
  pyranometer: "Pyranometers",
  dhi: "DHI",
  dni: "DNI pyrheliometers",
  rain: "Rain gauges",
  "module-temp": "Module temperature",
  "ambient-temp": "Ambient temperature",
  soiling: "Soiling sensors",
  "cloud-cover": "Cloud cover",
  wind: "Wind speed & direction",
};

/**
 * Detail pages carry a fixed action bar on phones, so other fixed bottom UI
 * (the announcement pill) steps aside there.
 */
export function isProductDetailPath(pathname: string) {
  return (
    /^\/products\/(sensors|dataloggers)\/[^/]+/.test(pathname) ||
    /^\/products\/(sun-scada|cms|ems|bess|mobile-apps|pv-analyzer|sky-forecast)\/?$/.test(pathname)
  );
}

/** Spec values still waiting on a datasheet never reach a live page. */
export function isConfirmedSpec(value: string) {
  const v = value.trim();
  return v.length > 0 && !/confirm/i.test(v);
}

