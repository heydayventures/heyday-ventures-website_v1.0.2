/**
 * Datasheets we host, keyed by catalog product slug. Files live in
 * public/datasheets/ (compressed, linearised PDFs, titled "… | Heyday Ventures").
 *
 * Only products that are on the website get a datasheet here. A product with
 * no entry shows "Request datasheet", which opens the contact form prefilled.
 * A datasheet URL saved on the product in the admin panel takes precedence.
 *
 * To add one: copy the PDF into public/datasheets/ and add a line below
 * (bytes = the file size, shown on the button).
 */

export type Datasheet = {
  file: string;
  bytes: number;
  pages: number;
};

export const DATASHEETS: Readonly<Record<string, Datasheet>> = {
  "hs-rf009": { file: "heysense-hs-rf009-datasheet.pdf", bytes: 648704, pages: 2 },
  "hs-rf010": { file: "heysense-hs-rf010-datasheet.pdf", bytes: 546845, pages: 2 },
  "hs-mts009": { file: "heysense-hs-mts009-datasheet.pdf", bytes: 484345, pages: 2 },
  // One datasheet covers both module temperature sensors.
  "hs-mts0010": { file: "heysense-hs-mts0010-mts0012-datasheet.pdf", bytes: 754226, pages: 3 },
  "hs-mts0012": { file: "heysense-hs-mts0010-mts0012-datasheet.pdf", bytes: 754226, pages: 3 },
  "hs-athb009": { file: "heysense-hs-athb009-datasheet.pdf", bytes: 611691, pages: 2 },
  "hs-dust": { file: "heysense-hs-dust-datasheet.pdf", bytes: 641228, pages: 2 },
  "hs-uan009": { file: "heysense-hs-uan009-datasheet.pdf", bytes: 234585, pages: 2 },
  "hs-an009": { file: "heysense-hs-an009-datasheet.pdf", bytes: 524328, pages: 2 },
  "hs-dl-edge": { file: "heyday-hs-dl-edge-datasheet.pdf", bytes: 389350, pages: 2 },
  "hs-dl-x": { file: "heyday-hs-dl-x-datasheet.pdf", bytes: 330478, pages: 2 },
};

export const datasheetHref = (datasheet: Datasheet) => `/datasheets/${datasheet.file}`;

/** Hosted datasheet URL for a product slug, or null. */
export function datasheetUrlFor(slug: string): string | null {
  const datasheet = DATASHEETS[slug];
  return datasheet ? datasheetHref(datasheet) : null;
}

/** "PDF, 0.6 MB" for a hosted datasheet URL; null for anything else (e.g. a manufacturer link). */
export function datasheetSizeLabel(url: string | null | undefined): string | null {
  if (!url) return null;
  const datasheet = Object.values(DATASHEETS).find((item) => datasheetHref(item) === url);
  if (!datasheet) return null;
  const mb = datasheet.bytes / (1024 * 1024);
  return `PDF, ${mb < 0.1 ? "0.1" : mb.toFixed(1)} MB`;
}
