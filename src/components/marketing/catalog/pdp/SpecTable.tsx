import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Cable,
  CloudSun,
  Gauge,
  Info,
  ListChecks,
  Plug,
  Radar,
  type LucideIcon,
} from "lucide-react";
import type { SpecGroup } from "./specs";

const GROUP_ICON: Record<string, LucideIcon> = {
  General: Building2,
  Measurement: Gauge,
  Output: Cable,
  Interfaces: Plug,
  Sensors: Radar,
  Environment: CloudSun,
  Other: ListChecks,
};

/**
 * Specifications as one spec sheet: groups flow in two balanced columns
 * (one on phones). Figures still being confirmed are listed in the sheet's
 * footer, never shown as placeholder rows.
 */
export function SpecTable({
  groups,
  modelName,
  pending,
}: {
  groups: SpecGroup[];
  modelName: string;
  pending: string[];
}) {
  return (
    <div className="pdp-specs">
      <div className="pdp-specs__head">
        <div>
          <h2 className="pdp-h2">Specifications</h2>
          <p className="pdp-lead">Published figures for the {modelName}, grouped for design review.</p>
        </div>
      </div>

      <div className="pdp-sheet">
        <div className="pdp-sheet__cols">
          {groups.map((group) => {
            const Icon = GROUP_ICON[group.title] ?? ListChecks;
            return (
              <section key={group.title} className="pdp-sheet__group" aria-label={group.title}>
                <h3>
                  <Icon size={14} strokeWidth={2} aria-hidden />
                  {group.title}
                </h3>
                <dl>
                  {group.rows.map((row) => (
                    <div key={row.label}>
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            );
          })}
        </div>

        {pending.length > 0 ? (
          <div className="pdp-sheet__pending">
            <span className="pdp-sheet__pending-label">
              <Info size={15} aria-hidden />
              Being confirmed
            </span>
            <ul aria-label="Figures being confirmed with the manufacturer">
              {pending.map((item) => (
                <li key={item}>{item.charAt(0).toUpperCase() + item.slice(1)}</li>
              ))}
            </ul>
            <Link href={`/contact?topic=datasheet&product=${encodeURIComponent(modelName)}`}>
              Request the datasheet <ArrowRight size={14} aria-hidden />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
