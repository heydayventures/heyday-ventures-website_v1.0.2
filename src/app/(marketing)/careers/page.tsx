import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { MarketingCta } from "@/components/marketing/MarketingCta";
import { CareersApply } from "@/components/marketing/CareersApply";
import { CareersBoard } from "@/components/marketing/CareersBoard";
import { Reveal } from "@/components/motion/Reveal";
import { AnimatedContent } from "@/components/motion/AnimatedContent";
import { ScrollStack } from "@/components/motion/ScrollStack";
import {
  CAREER_DISCIPLINES,
  CAREER_FACTS,
  CAREER_INTRO,
  CAREER_PROCESS,
} from "@/lib/careers";
import { metadataForPageSlug } from "@/lib/seo";
import "@/components/marketing/CareersPage.css";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("careers", {
    title: "Careers",
    description:
      "Engineering roles at Heyday Ventures — SCADA, sensing, solar analytics and commissioning, based in Noida.",
  });
}

export default function CareersPage() {
  return (
    <>
      <PageHero title="Careers" description={CAREER_INTRO}>
        <div className="careers-hero__actions">
          <MarketingCta href="#open-roles" label="View open roles" />
          <a href="#apply" className="careers-hero__ghost">
            Send a profile
          </a>
        </div>
      </PageHero>

      <section className="careers-section bg-elevated" aria-label="At a glance">
        <div className="site-shell careers-section__inner">
          <AnimatedContent distance={28} scale={0.98}>
            <ul className="careers-facts">
              {CAREER_FACTS.map((fact) => (
                <li key={fact.id} className="careers-facts__item">
                  <p className="type-kicker text-[11px] text-text-muted">{fact.label}</p>
                  <p className="careers-facts__value">{fact.value}</p>
                  <p className="careers-facts__hint">{fact.hint}</p>
                </li>
              ))}
            </ul>
          </AnimatedContent>
        </div>
      </section>

      <section className="careers-section bg-bg" aria-labelledby="career-tracks">
        <div className="site-shell careers-section__inner">
          <Reveal>
            <div className="careers-section__head">
              <p className="type-kicker text-xs text-accent">The work</p>
              <h2 id="career-tracks" className="careers-section__title">
                Four places the stack needs people
              </h2>
              <p className="careers-section__lede">
                Weather on the roof and alarms in the control room are the same system.
                Roles sit on one of these four parts of it.
              </p>
            </div>
          </Reveal>
          <ScrollStack className="careers-stack" topOffset={7.5} stagger={1.5} scaleStep={0.03}>
            {CAREER_DISCIPLINES.map((track) => (
              <article key={track.id} className="careers-track careers-track--stacked">
                <span className="careers-track__index">{track.index}</span>
                <h3>{track.title}</h3>
                <p>{track.body}</p>
              </article>
            ))}
          </ScrollStack>
        </div>
      </section>

      <section
        id="open-roles"
        className="careers-section bg-elevated"
        aria-labelledby="open-roles-title"
      >
        <div className="site-shell careers-section__inner">
          <Reveal>
            <div className="careers-section__head">
              <p className="type-kicker text-xs text-accent">Open roles</p>
              <h2 id="open-roles-title" className="careers-section__title">
                Current requisitions
              </h2>
              <p className="careers-section__lede">
                Four roles, hired directly from Noida. Open a requisition for the
                scope, then send the application at the bottom of the page.
              </p>
            </div>
          </Reveal>
          <CareersBoard />
        </div>
      </section>

      <section className="careers-section bg-bg" aria-labelledby="career-process">
        <div className="site-shell careers-section__inner">
          <Reveal>
            <div className="careers-section__head">
              <p className="type-kicker text-xs text-accent">How we hire</p>
              <h2 id="career-process" className="careers-section__title">
                A short loop, on the work itself
              </h2>
            </div>
          </Reveal>
          <AnimatedContent distance={32} scale={0.98}>
          <ol className="careers-steps">
            {CAREER_PROCESS.map((step, index) => (
              <li key={step.id} className="careers-step">
                <span className="careers-step__index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
          </AnimatedContent>
        </div>
      </section>

      <section id="apply" className="careers-section bg-elevated" aria-labelledby="apply-title">
        <div className="site-shell careers-section__inner">
          <div className="careers-apply">
            <div className="careers-apply__aside">
              <p className="type-kicker text-xs text-accent">Apply</p>
              <h2 id="apply-title" className="careers-section__title">
                Send a profile
              </h2>
              <p>
                Tell us which requisition fits, and point us at work we can read.
                If none of the four match, choose general interest — we keep it
                with the hiring notes.
              </p>
            </div>
            <CareersApply />
          </div>
        </div>
      </section>
    </>
  );
}
