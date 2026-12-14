import type { Metadata } from "next";
import { ArrowRight, BarChart3, Cpu, HardHat, MonitorCog } from "lucide-react";
import { CareersApply } from "@/components/marketing/CareersApply";
import { CareersBoard } from "@/components/marketing/CareersBoard";
import { Reveal } from "@/components/motion/Reveal";
import {
  CAREER_DISCIPLINES,
  CAREER_FACTS,
  CAREER_INTRO,
  CAREER_OPENINGS,
  CAREER_PROCESS,
  CAREER_TITLE,
} from "@/lib/careers";
import { metadataForPageSlug } from "@/lib/seo";
import "@/components/marketing/CompanyPages.css";
import "@/components/marketing/CareersPage.css";

export async function generateMetadata(): Promise<Metadata> {
  const meta = await metadataForPageSlug("careers", {
    title: "Careers",
    description:
      "Engineering roles at Heyday Ventures in Noida: SCADA software, embedded systems, PV performance analytics and commissioning.",
  });
  return { ...meta, alternates: { canonical: "/careers" } };
}

const DISCIPLINE_ICON = {
  sense: Cpu,
  control: MonitorCog,
  analyse: BarChart3,
  field: HardHat,
} as const;

export default function CareersPage() {
  const count = CAREER_OPENINGS.length;
  return (
    <>
      {/* Hero */}
      <section className="co-hero site-shell" aria-labelledby="careers-title">
        <div className="cr-hero">
          <div>
            <p className="co-kicker">Careers at Heyday</p>
            <h1 id="careers-title" className="co-title">
              {CAREER_TITLE}
            </h1>
            <p className="co-lede">{CAREER_INTRO}</p>
            <div className="co-actions">
              <a href="#open-roles" className="co-btn co-btn--primary">
                See {count} open {count === 1 ? "role" : "roles"} <ArrowRight size={16} aria-hidden />
              </a>
              <a href="#apply" className="co-btn">
                Send a profile
              </a>
            </div>
          </div>
          <dl className="cr-facts">
            {CAREER_FACTS.map((fact) => (
              <div key={fact.id} className="cr-facts__row">
                <dt>{fact.label}</dt>
                <dd>
                  <strong>{fact.value}</strong>
                  <span>{fact.hint}</span>
                </dd>
              </div>
            ))}
            <div className="cr-facts__row">
              <dt>Open now</dt>
              <dd>
                <strong>
                  {count} {count === 1 ? "role" : "roles"}
                </strong>
                <span>Software, hardware, analytics and field</span>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* The work */}
      <section className="co-section co-section--tint" aria-labelledby="career-tracks">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">The work</p>
              <h2 id="career-tracks" className="co-h2">
                Four places the stack needs people
              </h2>
              <p className="co-sublede">
                The weather on the roof and the alarms in the control room are one system. Every role sits on one
                part of it.
              </p>
            </header>
          </Reveal>
          <ul className="cr-tracks">
            {CAREER_DISCIPLINES.map((track) => {
              const Icon = DISCIPLINE_ICON[track.id];
              return (
                <li key={track.id} className="co-card cr-track">
                  <div className="cr-track__top">
                    <span className="co-icon" aria-hidden>
                      <Icon size={20} />
                    </span>
                    <span className="cr-track__index">{track.index}</span>
                  </div>
                  <h3>{track.title}</h3>
                  <p>{track.body}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Open roles */}
      <section id="open-roles" className="co-section cr-anchor" aria-labelledby="open-roles-title">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">Open roles</p>
              <h2 id="open-roles-title" className="co-h2">
                Current openings
              </h2>
              <p className="co-sublede">
                {count} {count === 1 ? "role" : "roles"}, hired directly from Noida. Open one for the scope, then
                apply in one step.
              </p>
            </header>
          </Reveal>
          <CareersBoard />
        </div>
      </section>

      {/* Process */}
      <section className="co-section co-section--tint" aria-labelledby="career-process">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">How we hire</p>
              <h2 id="career-process" className="co-h2">
                A short loop, about the work itself
              </h2>
            </header>
          </Reveal>
          <ol className="co-steps">
            {CAREER_PROCESS.map((step, index) => (
              <li key={step.id} className="co-step">
                <span className="co-step__node" aria-hidden>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Apply */}
      <section id="apply" className="co-section co-section--last cr-anchor" aria-labelledby="apply-title">
        <div className="site-shell cr-apply">
          <div className="cr-apply__aside">
            <p className="co-kicker">Apply</p>
            <h2 id="apply-title" className="co-h2">
              Send us your profile
            </h2>
            <p className="co-sublede">
              Pick the opening that fits, or choose general interest if none of them do. We keep every profile with the
              hiring notes.
            </p>
            <ul className="cr-apply__tips">
              <li>Link to work we can read: a repository, a portfolio, a paper or your LinkedIn.</li>
              <li>Tell us about one system you know well, and your part in it.</li>
              <li>We reply to every application at the email you give us.</li>
            </ul>
          </div>
          <div className="cr-apply__card">
            <CareersApply />
          </div>
        </div>
      </section>
    </>
  );
}
