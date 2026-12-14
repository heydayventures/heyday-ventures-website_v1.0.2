/**
 * Product photos for catalog SKUs, keyed by catalog slug.
 *
 * Only official manufacturer photos of the exact model (or, for the Kipp &
 * Zonen SMP10/SMP22 analogue variants, the maker's own SMP-series photo of
 * the shared housing). SKUs without a verified photo are left out on purpose
 * and keep their line drawing — Heysense sensors and HS-DL loggers need
 * Heyday's own product shots.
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
    src: "/products/reuniwatt-sky-insight-site.webp",
    alt: "Reuniwatt Sky InSight all-sky imager installed by Heyday Ventures on a solar plant, above a Heyday remote panel",
    credit: "Heyday Ventures",
    width: 1600,
    height: 1000,
  },
  "pv-analyzer": {
    src: "/products/entec-e1500.webp",
    alt: "Entec E-1500 Smart I-V Curve Tracer beside the E-Sens wireless irradiance and temperature sensor",
    credit: "Entec Solar",
    width: 1600,
    height: 1000,
    fit: "contain",
  },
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
  "sky-forecast": [
    {
      src: "/products/reuniwatt-sky-insight.webp",
      alt: "Reuniwatt Sky InSight all-sky imager with its components labelled",
      credit: "Reuniwatt",
      fit: "contain",
    },
  ],
};

export function productGallery(slug: string): ProductImage[] {
  const main = productImage(slug);
  return main ? [main, ...(PRODUCT_GALLERY[slug] ?? [])] : [...(PRODUCT_GALLERY[slug] ?? [])];
}
