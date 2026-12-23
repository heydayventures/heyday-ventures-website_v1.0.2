import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Cable,
  Cpu,
  Factory,
  Gauge,
  LayoutDashboard,
  Smartphone,
  UtilityPole,
  type LucideIcon,
} from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog";
import { type PathStep, sensorPath } from "./signal-paths";

const ICONS: Record<PathStep["icon"], LucideIcon> = {
  sensor: Gauge,
  signal: Cable,
  logger: Cpu,
  software: LayoutDashboard,
  field: Factory,
  fleet: Building2,
  mobile: Smartphone,
  grid: UtilityPole,
};

/**
 * A "Connects to" path: four linked stages in one card (field → signal →
 * acquisition → software, or wherever the product sits). The product's own
 * stage is marked "You are here"; the others link to their pages.
 */
export function SignalPath({ steps }: { steps: PathStep[] }) {
  return (
    <div className="pdp-path">
      <ol className="pdp-path__steps">
        {steps.map((step, index) => {
          const Icon = ICONS[step.icon];
          const body = (
            <>
              <span className="pdp-path__icon" aria-hidden>
                <Icon size={18} strokeWidth={1.9} />
              </span>
              <span className="pdp-path__kicker">
                {String(index + 1).padStart(2, "0")} · {step.kicker}
              </span>
              <strong className="pdp-path__name">{step.label}</strong>
              <span className="pdp-path__sub">{step.sub}</span>
              {step.self ? (
                <span className="pdp-path__here">You are here</span>
              ) : step.href ? (
                <span className="pdp-path__go">
                  View <ArrowRight size={13} aria-hidden />
                </span>
              ) : null}
            </>
          );
          return (
            <li key={`${step.kicker}-${index}`} className={step.self ? "pdp-path__step is-self" : "pdp-path__step"}>
              {step.href && !step.self ? (
                <Link href={step.href} className="pdp-path__card">
                  {body}
                </Link>
              ) : (
                <div className="pdp-path__card" aria-current={step.self ? "page" : undefined}>
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Sensor → its signal → the logger that reads it → SUN-SCADA. */
export function ConnectsTo({ product }: { product: CatalogProduct }) {
  return <SignalPath steps={sensorPath(product)} />;
}
