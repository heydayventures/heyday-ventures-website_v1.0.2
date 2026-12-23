/**
 * Product photos for catalog SKUs, keyed by catalog slug.
 *
 * Official manufacturer photos of the exact model (or, for the Kipp & Zonen
 * SMP10/SMP22 analogue variants, the maker's own SMP-series photo of the
 * shared housing), and Heyday's own product shots from the December 2026
 * brochure (Heysense sensors, HS-DL loggers, PV analyzer, Solar Forecasting).
 * SKUs without a verified photo keep their line drawing.
 *
 * To add one: drop a 16:10 image in public/products/ and add an entry here.
 */
export type ProductImage = {
  src: string;
  alt: string;
  /** Who the photo belongs to; shown in Quick Inspect. */
  credit: string;
  /** Intrinsic size; defaults to the 960×600 product tiles. */
  width?: number;
  height?: number;
  /** "contain" shows the whole image (portrait phone screens). */
  fit?: "cover" | "contain";
  /** CSS object-position, e.g. "top" to keep a dashboard header in view. */
  position?: string;
};

/** A brochure shot: 1200×750, product centred on white. */
function brochure(file: string, alt: string): ProductImage {
  return { src: `/products/${file}.webp`, alt, credit: "Heyday Ventures", width: 1200, height: 750, fit: "contain" };
}

const MODULE_TEMP = brochure(
  "heysense-hs-mts0012",
  "Heysense module temperature sensor bonded under a PV module, with its junction box",
);
const HS_DL_PRO = brochure("heyday-hs-dl-pro", "Heyday HS-DL Pro data logger board with terminal blocks");

const SMP_SERIES: ProductImage = {
  src: "/products/kipp-zonen-smp-series.webp",
  alt: "Kipp & Zonen SMP-series smart pyranometer on its levelling feet",
  credit: "Kipp & Zonen / OTT HydroMet",
};

export const PRODUCT_IMAGES: Readonly<Record<string, ProductImage>> = {
  "smp-10-a": SMP_SERIES,
  "smp-10-v": SMP_SERIES,
  "smp-22-a": SMP_SERIES,
  "smp-10x": {
    src: "/products/kipp-zonen-smp10x.webp",
    alt: "Kipp & Zonen SMP10X pyranometer",
    credit: "Kipp & Zonen / OTT HydroMet",
  },
  "smp-3": {
    src: "/products/kipp-zonen-smp3.webp",
    alt: "Kipp & Zonen SMP3 pyranometer",
    credit: "Kipp & Zonen / OTT HydroMet",
  },
  "smp-12": {
    src: "/products/kipp-zonen-smp12.webp",
    alt: "Kipp & Zonen SMP12 heated pyranometer",
    credit: "Kipp & Zonen / OTT HydroMet",
  },
  csd3: {
    src: "/products/kipp-zonen-csd3.webp",
    alt: "Kipp & Zonen CSD3 sunshine duration sensor installed outdoors",
    credit: "Kipp & Zonen / OTT HydroMet",
  },
  meteorain: {
    src: "/products/barani-meteorain.webp",
    alt: "BARANI MeteoRain rain gauge mounted on a mast arm",
    credit: "BARANI DESIGN Technologies",
  },
  "ta-ext-rs485-mb": {
    src: "/products/imt-ta-ext-rs485-mb.webp",
    alt: "IMT Ta-ext-RS485-MB ambient temperature sensor",
    credit: "IMT Technology",
  },
  "sun-scada": {
    src: "/products/software/scada-01-live-kpis.webp",
    alt: "SUN-SCADA plant overview with live KPIs, generation charts, and equipment status",
    credit: "SUN-SCADA",
    width: 1024,
    height: 529,
    position: "top",
  },
  ems: {
    src: "/products/software/ems-02-battery-status.webp",
    alt: "SUN-SCADA EMS battery status with SOC, SOH, and pack parameters",
    credit: "SUN-SCADA",
    width: 1024,
    height: 570,
    position: "top",
  },
  cms: {
    src: "/products/software/cms-01-fleet-overview.webp",
    alt: "SUN-SCADA CMS fleet overview with map, KPIs, and sites table",
    credit: "SUN-SCADA",
    width: 1600,
    height: 900,
    position: "top",
  },
  "mobile-apps": {
    src: "/products/software/mobile-03-sites-home.webp",
    alt: "SUN-SCADA mobile home with site list, capacity summary, and navigation",
    credit: "SUN-SCADA",
    width: 590,
    height: 1226,
    fit: "contain",
  },
  "sky-forecast": {
    src: "/products/heyday-sky-insight-site.webp",
    alt: "Solar Forecasting all-sky imager installed by Heyday Ventures on a solar power plant, above a Heyday remote panel",
    credit: "Heyday Ventures",
    width: 1600,
    height: 1000,
  },
  "pv-analyzer": brochure(
    "heyday-pv-analyzer",
    "Heyday PV analyzer kit in its rugged field case: I-V curve tracer, wireless irradiance sensor and accessories",
  ),
  "razon-plus": {
    ...brochure("kipp-zonen-razon-plus", "Kipp & Zonen RaZON+ solar tracker with pyrheliometer and shaded pyranometer"),
    credit: "Kipp & Zonen / Heyday Ventures",
  },
  "hs-rf010": brochure("heysense-hs-rf010", "Heysense HS-RF010 rain gauge beside its dual tipping-bucket mechanism"),
  "hs-mts0012": MODULE_TEMP,
  "hs-mts0010": MODULE_TEMP,
  "hs-athb009": brochure(
    "heysense-hs-athb009",
    "Heysense HS-ATHB009 temperature, humidity and pressure sensor in a white radiation shield",
  ),
  pccd: {
    src: "/products/optical-sensor-sweden-pccd.webp",
    alt: "Passive Cloud Cover Detector (PCCD) by Optical Sensor Sweden installed on a solar power plant between tracker rows",
    credit: "Heyday Ventures",
    width: 1600,
    height: 1000,
  },
  "hs-dust": brochure("heysense-hs-dust", "Heysense HS-DUST soiling station: reference PV module over its enclosure"),
  "hs-uan009": brochure("heysense-hs-uan009", "Heysense HS-UAN009 compact anemometer"),
  "hs-an009": brochure("heysense-hs-an009", "Heysense HS-AN009 cup anemometer and wind vane on a mounting bracket"),
  "hs-dl-370-pro": HS_DL_PRO,
  "hs-dl-370-pro-analog": HS_DL_PRO,
  "hs-dl-330": brochure("heyday-hs-dl", "Heyday HS-DL data logger board"),
  "hs-dl-edge": brochure("heyday-hs-dl-edge", "Heyday HS-DL Edge modular edge data logger, DIN-rail housing"),
  "hs-dl-x": brochure("heyday-hs-dl-x", "Heyday HS-DL X industrial communication gateway, DIN-rail housing"),
  "hs-dl-lite": brochure("heyday-hs-dl-lite", "Heyday HS-DL Lite industrial gateway, DIN-rail housing"),
};

export function productImage(slug: string): ProductImage | null {
  return PRODUCT_IMAGES[slug] ?? null;
}

/**
 * Extra angles for a product's detail-page gallery (side, on the mast,
 * wiring), shown after its main photo. Add entries as photography arrives;
 * a product with none still gets a one-photo gallery, and one with no photo
 * at all falls back to its line drawing.
 */
export const PRODUCT_GALLERY: Readonly<Record<string, readonly ProductImage[]>> = {
  pccd: [
    {
      src: "/products/optical-sensor-sweden-pccd-plinth.webp",
      alt: "PCCD cloud cover detector on its pole and concrete plinth at a solar power plant site",
      credit: "Heyday Ventures",
      width: 1600,
      height: 1000,
    },
  ],
  "sky-forecast": [brochure("heyday-sky-insight", "Solar Forecasting all-sky imager on its mast above a Heyday remote panel")],
};

export function productGallery(slug: string): ProductImage[] {
  const main = productImage(slug);
  return main ? [main, ...(PRODUCT_GALLERY[slug] ?? [])] : [...(PRODUCT_GALLERY[slug] ?? [])];
}
