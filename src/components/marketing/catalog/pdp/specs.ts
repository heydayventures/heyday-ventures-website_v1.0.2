import { isConfirmedSpec, type CatalogProduct } from "@/lib/catalog";

export type SpecRow = { label: string; value: string };
export type SpecGroup = { title: string; rows: SpecRow[] };

/** Which group each catalog spec key belongs to on a detail page. */
const GROUP_OF: Record<string, string> = {
  "ISO 9060 class": "Measurement",
  "Measurement range": "Measurement",
  Accuracy: "Measurement",
  Measurement: "Measurement",
  Horizon: "Measurement",
  "Output interface": "Output",
  "RS-485": "Interfaces",
  "Analog inputs": "Interfaces",
  Uplink: "Interfaces",
  Buffer: "Interfaces",
  "Heating / ventilation": "Environment",
  // Partner devices
  "Maximum voltage": "Measurement",
  "Maximum current": "Measurement",
  "Measurement time": "Measurement",
  "STC correction": "Measurement",
  "Field of view": "Measurement",
  Imaging: "Measurement",
  Operation: "Measurement",
  "Irradiance sensor": "Sensors",
  Temperature: "Sensors",
  "Module ID": "Sensors",
  "Embedded sensors": "Sensors",
  "Cloud outputs": "Output",
  Forecasting: "Output",
  Data: "Interfaces",
};

const GROUP_ORDER = ["General", "Measurement", "Sensors", "Output", "Interfaces", "Environment", "Other"];

/** "Not applicable" rows say nothing to a buyer, so they stay off the page. */
function shown(value: string) {
  return isConfirmedSpec(value) && !/^not applicable$/i.test(value.trim());
}

/** How a sensor talks to a logger, from its output spec and badges. */
export function outputKind(product: CatalogProduct): "rs485" | "analog" | "other" {
  const output = `${product.specs["Output interface"] ?? ""} ${product.protocolBadges.join(" ")}`.toLowerCase();
  if (/rs-?485|modbus/.test(output)) return "rs485";
  if (/4.20 ?ma|voltage|analog/.test(output)) return "analog";
  return "other";
}

const squash = (value: string) => value.toLowerCase().replace(/[\s-]/g, "");

/**
 * Protocol badges, minus the ISO class badge and any badge that only repeats
 * the output spec (a "4–20mA" badge beside a "4–20 mA" output).
 */
export function protocolsOf(product: CatalogProduct) {
  const output = squash(product.specs["Output interface"] ?? "");
  return product.protocolBadges.filter((badge) => !/^ISO /i.test(badge) && squash(badge) !== output);
}

export function specGroups(product: CatalogProduct): SpecGroup[] {
  const groups = new Map<string, SpecRow[]>();
  const push = (group: string, row: SpecRow) => {
    groups.set(group, [...(groups.get(group) ?? []), row]);
  };
  push("General", { label: "Manufacturer", value: product.manufacturer });
  push("General", { label: "Model / SKU", value: product.sku });
  push("General", { label: "Supplied by", value: product.isInHouse ? "Heyday (in-house)" : "Heyday partner" });
  for (const [key, value] of Object.entries(product.specs)) {
    // Manufacturer and model already lead the General group.
    if (key === "Make") continue;
    if (key === "Model") {
      if (shown(value) && value !== product.sku) push("General", { label: "Full name", value });
      continue;
    }
    if (shown(value)) push(GROUP_OF[key] ?? "Other", { label: key, value });
  }
  const protocols = protocolsOf(product);
  if (protocols.length > 0) push("Output", { label: "Protocol", value: protocols.join(", ") });
  return GROUP_ORDER.filter((title) => groups.has(title)).map((title) => ({
    title,
    rows: groups.get(title) ?? [],
  }));
}

/** Spec labels still waiting on the manufacturer's datasheet. */
export function pendingSpecs(product: CatalogProduct) {
  return Object.entries(product.specs)
    .filter(([, value]) => !isConfirmedSpec(value))
    .map(([key]) => key.toLowerCase());
}

const KEY_LABEL: Record<string, string> = {
  "ISO 9060 class": "ISO 9060",
  "Output interface": "Output",
  "Measurement range": "Range",
  "RS-485": "RS-485",
  Uplink: "Uplink",
  Buffer: "Buffer",
};

/** Up to three headline numbers for the hero. */
export function keySpecs(product: CatalogProduct): SpecRow[] {
  const out: SpecRow[] = [];
  for (const key of ["ISO 9060 class", "Output interface", "RS-485", "Uplink", "Measurement range"]) {
    const value = product.specs[key];
    if (value && shown(value) && value.length <= 40) out.push({ label: KEY_LABEL[key] ?? key, value });
  }
  const protocols = protocolsOf(product);
  if (protocols.length > 0) out.splice(Math.min(2, out.length), 0, { label: "Protocol", value: protocols[0] });
  return out.slice(0, 3);
}

/**
 * Tab-separated text for "Copy specs": two clean columns when pasted into
 * Excel, Word or a tender email, headed by the model.
 */
export function specsAsTsv(product: CatalogProduct, groups: SpecGroup[]) {
  const lines = [`Model\t${product.name}`];
  for (const group of groups) {
    for (const row of group.rows) {
      if (row.label === "Model / SKU" && row.value === product.name) continue;
      lines.push(`${row.label}\t${row.value}`);
    }
  }
  return lines.join("\n");
}
