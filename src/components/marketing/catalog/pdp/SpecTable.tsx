"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Building2,
  Cable,
  Check,
  ClipboardCopy,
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
  tsv,
  modelName,
  pending,
}: {
  groups: SpecGroup[];
  tsv: string;
  modelName: string;
  pending: string[];
}) {
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(tsv);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
    window.setTimeout(() => setCopied("idle"), 2200);
  }

  return (
    <div className="pdp-specs">
      <div className="pdp-specs__head">
        <div>
          <h2 className="pdp-h2">Specifications</h2>
          <p className="pdp-lead">Published figures for the {modelName}, grouped for design review.</p>
        </div>
        <button type="button" className="pdp-file__action" onClick={copy}>
          {copied === "done" ? <Check size={15} aria-hidden /> : <ClipboardCopy size={15} aria-hidden />}
          {copied === "done" ? "Copied" : copied === "failed" ? "Copy failed" : "Copy specs"}
        </button>
        <span className="sr-only" role="status">
          {copied === "done" ? `${modelName} specifications copied as two columns.` : ""}
        </span>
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
