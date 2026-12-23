"use client";

import { ScrollRow } from "@/components/ScrollRow";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Briefcase, Check, Link2, MapPin } from "lucide-react";
import { CAREER_OPENINGS, CAREER_TRACKS, type CareerTrack } from "@/lib/careers";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Openings as expandable rows, filterable by track. A link to
 * /careers#role-<id> opens that role on arrival.
 */
export function CareersBoard() {
  const [track, setTrack] = useState<CareerTrack | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const openings = useMemo(
    () => (track === "all" ? CAREER_OPENINGS : CAREER_OPENINGS.filter((role) => role.track === track)),
    [track],
  );

  useEffect(() => {
    const fromHash = () => {
      const match = window.location.hash.match(/^#role-(.+)$/);
      if (!match) return;
      const id = decodeURIComponent(match[1]);
      if (!CAREER_OPENINGS.some((role) => role.id === id)) return;
      setTrack("all");
      setOpenId(id);
      window.setTimeout(() => {
        document.getElementById(`role-${id}`)?.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start",
        });
      }, 60);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  function apply(roleId: string) {
    window.dispatchEvent(new CustomEvent("heyday-career-role", { detail: roleId }));
    document.getElementById("apply")?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }

  async function copyLink(roleId: string) {
    const url = `${window.location.origin}/careers#role-${roleId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(roleId);
      window.setTimeout(() => setCopied((current) => (current === roleId ? null : current)), 1800);
    } catch {
      window.location.hash = `role-${roleId}`;
    }
  }

  return (
    <div className="cr-board">
      <ScrollRow className="cr-filters" role="group" aria-label="Filter openings by track">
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
              className="cr-filter"
              aria-pressed={selected}
              onClick={() => setTrack(item.id)}
            >
              {item.label}
              <span>{count}</span>
            </button>
          );
        })}
      </ScrollRow>

      <ul className="cr-roles">
        {openings.map((role) => {
          const open = openId === role.id;
          const panelId = `role-panel-${role.id}`;
          return (
            <li key={role.id} id={`role-${role.id}`} className={open ? "cr-role is-open" : "cr-role"}>
              <button
                type="button"
                className="cr-role__head"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId(open ? null : role.id)}
              >
                <span className="cr-role__index">{role.index}</span>
                <span className="cr-role__identity">
                  <span className="cr-role__title">{role.title}</span>
                  <span className="cr-role__meta">
                    <span>
                      <Briefcase size={13} aria-hidden /> {role.trackLabel} · {role.type}
                    </span>
                    <span>
                      <MapPin size={13} aria-hidden /> {role.location}
                    </span>
                  </span>
                </span>
                <span className="cr-role__toggle" aria-hidden />
              </button>
              <div id={panelId} className="cr-role__more" hidden={!open}>
                <p className="cr-role__summary">{role.summary}</p>
                <div className="cr-role__cols">
                  <div>
                    <h4>What you will do</h4>
                    <ul>
                      {role.scope.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4>What you bring</h4>
                    <ul>
                      {role.bring.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="cr-role__actions">
                  <button type="button" className="co-btn co-btn--primary" onClick={() => apply(role.id)}>
                    Apply for this role <ArrowRight size={16} aria-hidden />
                  </button>
                  <button type="button" className="cr-role__copy" onClick={() => copyLink(role.id)}>
                    {copied === role.id ? <Check size={15} aria-hidden /> : <Link2 size={15} aria-hidden />}
                    <span aria-live="polite">{copied === role.id ? "Link copied" : "Copy link"}</span>
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
