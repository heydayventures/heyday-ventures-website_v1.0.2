import type { CatalogProduct } from "@/lib/catalog";
import { outputKind, protocolsOf } from "./specs";

/** One stage of a "Connects to" path. `icon` names a lucide icon in SignalPath. */
export type PathStep = {
  kicker: string;
  icon: "sensor" | "signal" | "logger" | "software" | "field" | "fleet" | "mobile" | "grid";
  label: string;
  sub: string;
  href?: string;
  self?: boolean;
};

const SUN_SCADA: Omit<PathStep, "kicker" | "icon"> = {
  label: "SUN-SCADA",
  sub: "Plant dashboards, alarms and control",
  href: "/products/sun-scada",
};
const SUN_CMS: Omit<PathStep, "kicker" | "icon"> = {
  label: "SUN-CMS",
  sub: "Every plant on one operations desk",
  href: "/products/cms",
};

/* ------------------------------------------------------------- Sensors */

function loggerFor(product: CatalogProduct): Omit<PathStep, "kicker" | "icon"> {
  const kind = outputKind(product);
  if (kind === "rs485") {
    return { label: "HS-DL Pro", sub: "4 isolated RS-485 ports", href: "/products/dataloggers/hs-dl-370-pro" };
  }
  if (kind === "analog") {
    return { label: "HS-DL Pro with Analog", sub: "Analog input channels", href: "/products/dataloggers/hs-dl-370-pro-analog" };
  }
  return { label: "Heyday datalogger", sub: "Input type set at commissioning", href: "/products/dataloggers" };
}

function signalOf(product: CatalogProduct) {
  const protocol = protocolsOf(product)[0];
  const output = product.specs["Output interface"];
  if (protocol && output && !/confirm/i.test(output)) return { label: protocol, sub: output };
  if (protocol) return { label: protocol, sub: "Signal to the logger" };
  if (output && !/confirm/i.test(output)) return { label: output, sub: "Signal to the logger" };
  return { label: "Signal", sub: "Confirmed on the datasheet" };
}

/** Sensor → its signal → the logger that reads it → SUN-SCADA. */
export function sensorPath(product: CatalogProduct): PathStep[] {
  return [
    { kicker: "Sensor", icon: "sensor", label: product.name, sub: product.manufacturer, self: true },
    { kicker: "Signal", icon: "signal", ...signalOf(product) },
    { kicker: "Datalogger", icon: "logger", ...loggerFor(product) },
    { kicker: "Software", icon: "software", ...SUN_SCADA },
  ];
}

/* ----------------------------------------------------------- Loggers */

const GATEWAYS = new Set(["hs-dl-edge", "hs-dl-x", "hs-dl-lite"]);

/**
 * Weather-station loggers: sensors → RS-485 / analog → this logger → SUN-SCADA.
 * Gateways (Edge, X, Lite): field equipment → industrial protocols → this
 * gateway → SUN-SCADA or the cloud.
 */
export function loggerPath(product: CatalogProduct): PathStep[] {
  if (GATEWAYS.has(product.slug)) {
    return [
      {
        kicker: "Field devices",
        icon: "field",
        label: "Inverters, meters, PLCs",
        sub: "Legacy and modern equipment",
      },
      { kicker: "Protocols", icon: "signal", label: "Industrial protocols", sub: "Serial and Ethernet field buses" },
      { kicker: "Gateway", icon: "logger", label: product.name, sub: product.manufacturer, self: true },
      {
        kicker: "Software",
        icon: "software",
        label: "SUN-SCADA or cloud",
        sub: "Plant SCADA, SUN-CMS or your platform",
        href: "/products/sun-scada",
      },
    ];
  }
  const analog = product.protocolBadges.some((badge) => /4.20 ?ma/i.test(badge));
  return [
    {
      kicker: "Sensors",
      icon: "sensor",
      label: "Weather station sensors",
      sub: "Irradiance, wind, temperature, rain, soiling",
      href: "/products/weather-monitoring-station",
    },
    {
      kicker: "Signal",
      icon: "signal",
      label: analog ? "RS-485 Modbus + 4–20 mA" : "RS-485 Modbus RTU",
      sub: analog ? "Digital and analog sensors" : "Digital sensors on isolated ports",
    },
    { kicker: "Datalogger", icon: "logger", label: product.name, sub: "Store-and-forward when the link drops", self: true },
    { kicker: "Software", icon: "software", ...SUN_SCADA, sub: "Over Modbus TCP/IP" },
  ];
}

/* ---------------------------------------------------------- Software */

/** Where each platform sits: what feeds it and what it feeds. Null when there is no path to draw. */
export function softwarePath(product: CatalogProduct): PathStep[] | null {
  const self = { label: product.name, sub: "You are here", self: true } as const;
  switch (product.slug) {
    case "sun-scada":
      return [
        {
          kicker: "Field",
          icon: "sensor",
          label: "Weather station & plant devices",
          sub: "Sensors, inverters, meters, relays",
          href: "/products/weather-monitoring-station",
        },
        {
          kicker: "Acquisition",
          icon: "logger",
          label: "HS-DL dataloggers",
          sub: "Modbus, IEC 61850, IEC 60870-5-104",
          href: "/products/dataloggers",
        },
        { kicker: "Plant SCADA", icon: "software", ...self, sub: "SLD, strings, alarms, PPC" },
        { kicker: "Fleet", icon: "fleet", ...SUN_CMS },
      ];
    case "cms":
      return [
        { kicker: "Plants", icon: "software", ...SUN_SCADA, sub: "One SCADA per solar power plant" },
        { kicker: "Uplink", icon: "signal", label: "MQTT / OPC UA", sub: "Secure link from each site" },
        { kicker: "Fleet", icon: "fleet", ...self, sub: "Fleet KPIs, comparison, escalation" },
        {
          kicker: "On the move",
          icon: "mobile",
          label: "Mobile app",
          sub: "Alarms and status on Android and iOS",
          href: "/products/mobile-apps",
        },
      ];
    case "ems":
      return [
        {
          kicker: "Assets",
          icon: "field",
          label: "PV, storage, loads, meters",
          sub: "Inverters, battery PCS, energy meters",
        },
        { kicker: "Protocols", icon: "signal", label: "Modbus TCP / IEC 61850", sub: "Fast, local control links" },
        { kicker: "Energy management", icon: "software", ...self, sub: "Dispatch against schedule and forecast" },
        { kicker: "Fleet", icon: "fleet", ...SUN_CMS },
      ];
    case "mobile-apps":
      return [
        { kicker: "Plants", icon: "software", ...SUN_SCADA },
        { kicker: "Fleet", icon: "fleet", ...SUN_CMS },
        { kicker: "Push", icon: "signal", label: "MQTT", sub: "Alarms pushed as they happen" },
        { kicker: "Mobile", icon: "mobile", ...self, sub: "Android and iOS" },
      ];
    default:
      return null;
  }
}
