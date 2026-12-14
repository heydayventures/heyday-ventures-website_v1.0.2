import Link from "next/link";
import { ArrowRight, Cable, Cpu, Gauge, LayoutDashboard } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog";
import { outputKind, protocolsOf } from "./specs";

type Link_ = { label: string; sub: string; href?: string; self?: boolean };

/** Which Heyday logger reads a sensor, from its output. */
function loggerFor(product: CatalogProduct): Link_ {
  const kind = outputKind(product);
  if (kind === "rs485") {
    return { label: "HS-DL 370 Pro", sub: "4 isolated RS-485 ports", href: "/products/dataloggers/hs-dl-370-pro" };
  }
  if (kind === "analog") {
    return {
      label: "HS-DL 370 Pro with Analog",
      sub: "Analog input channels",
      href: "/products/dataloggers/hs-dl-370-pro-analog",
    };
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

const STAGES = [
  { kicker: "Sensor", Icon: Gauge },
  { kicker: "Signal", Icon: Cable },
  { kicker: "Datalogger", Icon: Cpu },
  { kicker: "Software", Icon: LayoutDashboard },
] as const;

/**
 * This sensor → its signal → the logger that reads it → SUN-SCADA, drawn as
 * one signal path inside a single card, like the station and spec panels.
 */
export function ConnectsTo({ product }: { product: CatalogProduct }) {
  const chain: Link_[] = [
    { label: product.name, sub: product.manufacturer, self: true },
    signalOf(product),
    loggerFor(product),
    { label: "SUN-SCADA", sub: "Plant dashboards and alarms", href: "/products/sun-scada" },
  ];
  return (
    <div className="pdp-path">
      <ol className="pdp-path__steps">
        {chain.map((step, index) => {
          const { kicker, Icon } = STAGES[index];
          const body = (
            <>
              <span className="pdp-path__icon" aria-hidden>
                <Icon size={18} strokeWidth={1.9} />
              </span>
              <span className="pdp-path__kicker">
                {String(index + 1).padStart(2, "0")} · {kicker}
              </span>
              <strong className="pdp-path__name">{step.label}</strong>
              <span className="pdp-path__sub">{step.sub}</span>
              {step.href ? (
                <span className="pdp-path__go">
                  View <ArrowRight size={13} aria-hidden />
                </span>
              ) : step.self ? (
                <span className="pdp-path__here">You are here</span>
              ) : null}
            </>
          );
          return (
            <li key={kicker} className={step.self ? "pdp-path__step is-self" : "pdp-path__step"}>
              {step.href ? (
                <Link href={step.href} className="pdp-path__card">
                  {body}
                </Link>
              ) : (
                <div className="pdp-path__card">{body}</div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
