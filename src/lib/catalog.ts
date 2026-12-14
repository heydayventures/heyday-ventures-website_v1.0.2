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
      "Multi-OEM sensors for irradiance, rain, module temperature, ambient temperature and soiling.",
    archetype: "WMS",
    sortOrder: 0,
  },
  {
    slug: "dataloggers",
    title: "Dataloggers",
    summary:
      "In-house Heyday loggers for isolated RS-485, analog inputs and store-and-forward.",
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
    slug: "partner-instruments",
    title: "Partner instruments",
    summary: "OEM instruments offered with the Heyday stack.",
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
    datasheetUrl: null,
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
    slug: "ms-80m",
    categorySlug: "weather-monitoring-station",
    name: "MS-80M",
    sku: "MS-80M",
    manufacturer: "EKO",
    isInHouse: false,
    subDiscipline: "pyranometer",
    summary: "EKO MS-80M (also written MS80M), a Class A pyranometer with a digital output.",
    specs: {
      "ISO 9060 class": "Class A",
      "Output interface": "RS-485 Modbus",
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      "Heating / ventilation": CONFIRM,
    },
    protocolBadges: ["Modbus RTU", "ISO 9060:2018 Class A"],
    sortOrder: 10,
  }),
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
    slug: "rs-mts009",
    categorySlug: "weather-monitoring-station",
    name: "RS-MTS009",
    sku: "RS-MTS009",
    manufacturer: "SEVEN",
    isInHouse: false,
    subDiscipline: "module-temp",
    summary: "SEVEN module-temperature sensor with a serial output.",
    specs: {
      "ISO 9060 class": "Not applicable",
      "Output interface": "RS-485 Modbus",
      "Measurement range": CONFIRM,
      Accuracy: CONFIRM,
      "Heating / ventilation": "Not applicable",
    },
    protocolBadges: ["Modbus RTU"],
    sortOrder: 53,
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
];

const loggers: CatalogProduct[] = [
  product({
    slug: "hs-dl-370-pro",
    categorySlug: "dataloggers",
    name: "HS-DL 370 Pro",
    sku: "HS-DL 370 Pro",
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
    name: "HS-DL 370 Pro with Analog",
    sku: "HS-DL 370 Pro with Analog",
    manufacturer: "Heyday",
    isInHouse: true,
    subDiscipline: "logger",
    summary: "HS-DL 370 Pro plus analog input channels for 4–20 mA and voltage sensors.",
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
    name: "HS-DL 330 4X RS485",
    sku: "HS-DL 330 4X RS485",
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
    summary: "Supervisory control for a solar plant: SLD, strings and grid-code power control.",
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
    sku: "CMS",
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
    sku: "EMS",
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

const partners: CatalogProduct[] = [
  product({
    slug: "pv-analyzer",
    categorySlug: "partner-instruments",
    name: "PV Analyzer",
    sku: "E-1500",
    manufacturer: "Entec",
    isInHouse: false,
    subDiscipline: "iv-curve",
    summary:
      "Entec E-1500 smart I-V curve tracer: tests PV modules and strings up to 1500 V and 35 A in 30–200 ms, with automatic STC correction to IEC 60891.",
    specs: {
      Make: "Entec",
      Model: "E-1500 Smart I-V Curve Tracer",
      "Maximum voltage": "1500 V",
      "Maximum current": "35 A",
      "Measurement time": "30–200 ms (typical)",
      "Irradiance sensor": "E-Sens wireless irradiance and temperature sensor, 100+ m range",
      "Temperature": "E-Temp infrared thermometer",
      "STC correction": "Automatic extrapolation to IEC 60891",
      "Module ID": "Barcode reader",
      "Data": "Wi-Fi sync to PVET servers: reports, history, fault diagnosis",
    },
    protocolBadges: [],
    sortOrder: 0,
  }),
  product({
    slug: "sky-forecast",
    categorySlug: "partner-instruments",
    name: "Sky Forecast",
    sku: "Sky InSight",
    manufacturer: "Reuniwatt",
    isInHouse: false,
    subDiscipline: "forecast",
    summary:
      "Reuniwatt Sky InSight™: a patented infrared all-sky imager that tracks cloud cover day and night and feeds intra-hour solar forecasts.",
    specs: {
      Make: "Reuniwatt",
      Model: "Sky InSight™",
      "Imaging": "Infrared camera over a hemispherical mirror",
      "Field of view": "180° (about 2 km radius of sky)",
      "Operation": "24/7, day and night",
      "Embedded sensors": "Solar reference cell, thermometer, humidity sensor",
      "Cloud outputs": "Cloud cover, cloud type, fog, cloud-base height",
      "Forecasting": "Intra-hour irradiance with Reuniwatt InstaCast™",
      "Data": "Acquisition and transmission built in",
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
  ...partners,
];

export function staticCatalog() {
  return {
    categories: CATALOG_CATEGORIES.map((category) => ({
      ...category,
      products: CATALOG_PRODUCTS.filter((item) => item.categorySlug === category.slug),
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
  "partner-instruments": "/products/partner-devices",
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

