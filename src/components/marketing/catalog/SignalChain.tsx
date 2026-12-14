"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { CATEGORY_PAGE } from "@/lib/catalog";
import "./SignalChain.css";

type StageId = "field" | "edge" | "local" | "fleet";

type Stage = {
  id: StageId;
  label: string;
  detail: string;
  /** One line of what happens at this hop, from the catalog copy. */
  facts: string;
  href: string;
  /** Hub category this stage belongs to (drives the active state). */
  category: string;
};

const STAGES: Stage[] = [
  {
    id: "field",
    label: "Field sensors",
    detail: "Weather station",
    facts: "GHI · POA · rain · temperature · soiling",
    href: CATEGORY_PAGE["weather-monitoring-station"] ?? "/products/weather-monitoring-station",
    category: "weather-monitoring-station",
  },
  {
    id: "edge",
    label: "Edge acquisition",
    detail: "HS-DL loggers",
    facts: "Isolated RS-485 · uplink · store-and-forward",
    href: CATEGORY_PAGE.dataloggers ?? "/products/dataloggers",
    category: "dataloggers",
  },
  {
    id: "local",
    label: "Local control",
    detail: "SUN-SCADA / EMS",
    facts: "SLD · strings · grid-code power control",
    href: "/products/sun-scada",
    category: "software",
  },
  {
    id: "fleet",
    label: "Fleet cloud",
    detail: "CMS / Mobile apps",
    facts: "Many plants from one desk · alarms in the field",
    href: "/products/cms",
    category: "software",
  },
];

export function SignalChain({
  category,
  kicker = "Edge to cloud",
  title = "One reading, four hops",
  summary,
}: {
  category?: string;
  kicker?: string;
  title?: string;
  summary?: string;
}) {
  return (
    <section className="sigchain" aria-labelledby="sigchain-title">
      <header className="sigchain__head">
        <div>
          <p className="sigchain__kicker">{kicker}</p>
          <h2 id="sigchain-title" className="sigchain__title">
            {title}
          </h2>
          {summary ? <p className="sigchain__summary">{summary}</p> : null}
        </div>
        <dl className="sigchain__key" aria-label="Legend">
          <div>
            <dt className="sigchain__key-line sigchain__key-line--data" aria-hidden>
              <i />
            </dt>
            <dd>
              <strong>Readings</strong> flow up
            </dd>
          </div>
          <div>
            <dt className="sigchain__key-line sigchain__key-line--cmd" aria-hidden>
              <i />
            </dt>
            <dd>
              <strong>Setpoints</strong> flow down
            </dd>
          </div>
        </dl>
      </header>

      <div className="sigchain__body">
        <div className="sigchain__rail" aria-hidden>
          <span className="sigchain__line" />
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="sigchain__packet sigchain__packet--data"
              style={{ "--delay": `${index * 1.4}s` } as CSSProperties}
            />
          ))}
          <span
            className="sigchain__packet sigchain__packet--cmd"
            style={{ "--delay": "0.9s" } as CSSProperties}
          />
        </div>

        <ol className="sigchain__stages">
          {STAGES.map((stage, index) => {
            const active = category === stage.category;
            return (
              <li key={stage.id} style={{ "--i": index } as CSSProperties}>
                <Link
                  href={stage.href}
                  className="sigchain__stage"
                  data-stage={stage.id}
                  aria-current={active ? "true" : undefined}
                >
                  <span className="sigchain__node">
                    <StageIcon id={stage.id} />
                  </span>
                  <span className="sigchain__copy">
                    <span className="sigchain__index">{String(index + 1).padStart(2, "0")}</span>
                    <strong className="sigchain__label">{stage.label}</strong>
                    <span className="sigchain__detail">{stage.detail}</span>
                    <span className="sigchain__facts">{stage.facts}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** Small animated instrument for each hop. */
function StageIcon({ id }: { id: StageId }) {
  if (id === "field") {
    return (
      <svg className="sigicon sigicon--field" viewBox="0 0 64 64" aria-hidden>
        <path className="sigicon__ping" d="M20 22a17 17 0 0 1 24 0" />
        <path className="sigicon__ping" d="M15 16a24 24 0 0 1 34 0" />
        <path className="sigicon__ping" d="M10 10a31 31 0 0 1 44 0" />
        <path className="sigicon__glass" d="M23 40a9 9 0 0 1 18 0Z" />
        <path className="sigicon__body" d="M14 40h36l-5 6H19Z" />
        <line className="sigicon__stroke" x1="32" y1="46" x2="32" y2="56" />
        <line className="sigicon__stroke" x1="24" y1="56" x2="40" y2="56" />
      </svg>
    );
  }
  if (id === "edge") {
    return (
      <svg className="sigicon sigicon--edge" viewBox="0 0 64 64" aria-hidden>
        <line className="sigicon__stroke" x1="6" y1="46" x2="58" y2="46" />
        <rect className="sigicon__body" x="14" y="16" width="36" height="34" rx="4" />
        <line className="sigicon__stroke sigicon__stroke--soft" x1="20" y1="24" x2="36" y2="24" />
        {[0, 1, 2, 3].map((index) => (
          <circle
            key={index}
            className="sigicon__led"
            cx={22 + index * 7}
            cy="38"
            r="2.6"
            style={{ animationDelay: `${index * 0.22}s` }}
          />
        ))}
        <circle className="sigicon__led sigicon__led--power" cx="44" cy="24" r="2.4" />
      </svg>
    );
  }
  if (id === "local") {
    return (
      <svg className="sigicon sigicon--local" viewBox="0 0 64 64" aria-hidden>
        <rect className="sigicon__body" x="8" y="12" width="48" height="32" rx="4" />
        <polyline
          className="sigicon__trend"
          points="13,36 20,32 26,34 32,24 38,27 44,19 51,22"
        />
        <circle className="sigicon__alarm" cx="50" cy="17" r="2.4" />
        <line className="sigicon__stroke" x1="32" y1="44" x2="32" y2="52" />
        <line className="sigicon__stroke" x1="22" y1="52" x2="42" y2="52" />
      </svg>
    );
  }
  return (
    <svg className="sigicon sigicon--fleet" viewBox="0 0 64 64" aria-hidden>
      <path
        className="sigicon__body"
        d="M20 32a9 9 0 0 1 1-18 12 12 0 0 1 23 3 8 8 0 0 1-1 15Z"
      />
      <line className="sigicon__link" x1="32" y1="32" x2="16" y2="48" />
      <line className="sigicon__link" x1="32" y1="32" x2="32" y2="50" />
      <line className="sigicon__link" x1="32" y1="32" x2="48" y2="48" />
      {[
        [16, 48],
        [32, 50],
        [48, 48],
      ].map(([cx, cy], index) => (
        <circle
          key={index}
          className="sigicon__site"
          cx={cx}
          cy={cy}
          r="3.4"
          style={{ animationDelay: `${index * 0.45}s` }}
        />
      ))}
    </svg>
  );
}
