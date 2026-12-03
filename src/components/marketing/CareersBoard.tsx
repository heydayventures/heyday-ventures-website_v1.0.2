"use client";

import { useMemo, useState } from "react";
import { CAREER_OPENINGS, CAREER_TRACKS, type CareerTrack } from "@/lib/careers";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CareersBoard() {
  const [track, setTrack] = useState<CareerTrack | "all">("all");

  const openings = useMemo(
    () =>
      track === "all"
        ? CAREER_OPENINGS
        : CAREER_OPENINGS.filter((role) => role.track === track),
    [track],
  );

  function apply(roleId: string) {
    window.dispatchEvent(
      new CustomEvent("heyday-career-role", { detail: roleId }),
    );
    document.getElementById("apply")?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <div className="careers-board">
      <div className="careers-board__filters" role="toolbar" aria-label="Filter roles">
        {CAREER_TRACKS.map((item) => {
          const selected = track === item.id;
          const count =
            item.id === "all"
              ? CAREER_OPENINGS.length
              : CAREER_OPENINGS.filter((role) => role.track === item.id).length;
          return (
            <button
              key={item.id}
              type="button"
              className="careers-chip"
              aria-pressed={selected}
              onClick={() => setTrack(item.id)}
            >
              {item.label}
              <span className="careers-chip__count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="careers-board__list">
        {openings.map((role) => (
          <details key={role.id} className="careers-role" id={`role-${role.id}`}>
            <summary className="careers-role__summary">
              <span className="careers-role__index">{role.index}</span>
              <span className="careers-role__identity">
                <span className="careers-role__title">{role.title}</span>
                <span className="careers-role__meta">
                  {role.trackLabel}
                  <span aria-hidden> · </span>
                  {role.type}
                </span>
              </span>
              <span className="careers-role__location">{role.location}</span>
              <span className="careers-role__chevron" aria-hidden />
            </summary>
            <div className="careers-role__panel">
              <p className="careers-role__summary-copy">{role.summary}</p>
              <div className="careers-role__cols">
                <div>
                  <p className="careers-role__label">Scope</p>
                  <ul>
                    {role.scope.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="careers-role__label">What you bring</p>
                  <ul>
                    {role.bring.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <button
                type="button"
                className="careers-role__apply"
                onClick={() => apply(role.id)}
              >
                Apply for {role.title}
                <span aria-hidden> →</span>
              </button>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
