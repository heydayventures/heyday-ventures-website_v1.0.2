import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/marketing/PageHero";
import { MarketingCta } from "@/components/marketing/MarketingCta";
import { Reveal } from "@/components/motion/Reveal";
import { AnimatedContent } from "@/components/motion/AnimatedContent";
import { HOME_IMPACT_STATS } from "@/lib/home-impact";
import { metadataForPageSlug } from "@/lib/seo";
import {
  ABOUT_INTRO,
  ABOUT_MISSION,
  ABOUT_PRESENCE,
  ABOUT_STORY,
  ABOUT_TEAM,
  ABOUT_VALUES,
  ABOUT_VISION,
} from "@/lib/about";
import "@/components/marketing/AboutPage.css";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("about", {
    title: "About Us",
    description:
      "Vision, mission, values and the teams behind Heyday Ventures — sensing, SCADA and energy technology from Noida.",
  });
}

export default function AboutPage() {
  return (
    <>
      <PageHero title="About Us" description={ABOUT_INTRO}>
        <div className="about-hero__actions">
          <MarketingCta href="/contact" label="Talk to us" />
          <Link href="/careers" className="about-hero__ghost">
            Explore careers
          </Link>
        </div>
      </PageHero>

      <section className="about-section bg-elevated" aria-label="At a glance">
        <div className="site-shell about-section__inner">
          <Reveal>
            <div className="about-snapshot">
              <ul className="about-snapshot__grid">
                {HOME_IMPACT_STATS.map((stat) => (
                  <li key={stat.id} className="about-snapshot__item">
                    <p className="type-kicker text-[11px] text-text-muted">
                      {stat.label}
                    </p>
                    <p className="about-snapshot__metric">
                      {stat.decimals > 0
                        ? stat.target.toFixed(stat.decimals)
                        : stat.target.toLocaleString("en-IN")}
                      <span className="about-snapshot__unit">{stat.unit}</span>
                    </p>
                    <p className="about-snapshot__hint">{stat.hint}</p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="about-section bg-bg" aria-labelledby="about-story">
        <div className="site-shell about-section__inner">
          <Reveal>
            <div className="about-section__head">
              <p className="type-kicker text-xs text-accent">
                {ABOUT_STORY.kicker}
              </p>
              <h2 id="about-story" className="about-section__title">
                {ABOUT_STORY.title}
              </h2>
            </div>
          </Reveal>

          <div className="about-story">
            <Reveal>
              <div className="about-story__media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ABOUT_STORY.image.src}
                  alt={ABOUT_STORY.image.alt}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="about-story__copy">
                {ABOUT_STORY.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
                <ul className="about-story__pillars">
                  {ABOUT_STORY.pillars.map((pillar) => (
                    <li key={pillar.id} className="about-story__pillar">
                      <span className="about-story__pillar-label">
                        {pillar.label}
                      </span>
                      <p>{pillar.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <ul className="about-presence mt-10 sm:mt-12">
              {ABOUT_PRESENCE.map((item) => (
                <li key={item.id} className="about-presence__item">
                  <span className="about-presence__label">{item.label}</span>
                  <span className="about-presence__value">{item.value}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section
        className="about-section bg-elevated"
        aria-labelledby="about-vision"
      >
        <div className="site-shell about-section__inner">
          <Reveal>
            <div className="about-section__head">
              <p className="type-kicker text-xs text-accent">
                {ABOUT_VISION.kicker}
              </p>
              <h2 id="about-vision" className="about-section__title">
                Where we are headed
              </h2>
              <p className="about-section__accent">{ABOUT_VISION.headline}</p>
              <p className="about-section__lede">{ABOUT_VISION.lede}</p>
            </div>
          </Reveal>

          <div className="about-vision__grid">
            <Reveal>
              <div className="about-vision__figure" aria-hidden>
                {ABOUT_VISION.bands.map((band) => (
                  <div
                    key={band.id}
                    className={`about-vision__band about-vision__band--${band.tone}`}
                  >
                    {band.label}
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <ul className="about-vision__points">
                {ABOUT_VISION.bands.map((band) => (
                  <li key={band.id} className="about-vision__point">
                    <span className="about-vision__point-label">
                      {band.label}
                    </span>
                    <p>{band.detail}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="about-section bg-bg" aria-labelledby="about-mission">
        <div className="site-shell about-section__inner">
          <Reveal>
            <div className="about-section__head">
              <p className="type-kicker text-xs text-accent">
                {ABOUT_MISSION.kicker}
              </p>
              <h2 id="about-mission" className="about-section__title">
                How we work
              </h2>
              <p className="about-section__lede">{ABOUT_MISSION.lede}</p>
            </div>
          </Reveal>

          <ol className="about-mission">
            {ABOUT_MISSION.items.map((item, index) => (
              <li key={item.id} className="about-mission__item">
                <span className="about-mission__node" aria-hidden>
                  {index + 1}
                </span>
                <AnimatedContent delay={Math.min(index, 5) * 0.06} distance={30} scale={0.97}>
                  <article className="about-mission__card">
                    <h3 className="about-mission__title">{item.title}</h3>
                    <p className="about-mission__body">{item.body}</p>
                  </article>
                </AnimatedContent>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="about-section bg-elevated"
        aria-labelledby="about-values"
      >
        <div className="site-shell about-section__inner">
          <Reveal>
            <div className="about-section__head">
              <p className="type-kicker text-xs text-accent">
                {ABOUT_VALUES.kicker}
              </p>
              <h2 id="about-values" className="about-section__title">
                What we stand for
              </h2>
              <p className="about-section__lede">{ABOUT_VALUES.lede}</p>
            </div>
          </Reveal>

          <div className="about-values__mark" aria-hidden>
            <span className="about-values__diamond" />
          </div>

          <div className="about-values">
            {ABOUT_VALUES.items.map((value, index) => (
              <AnimatedContent key={value.id} delay={Math.min(index, 5) * 0.05} distance={24}>
                <article className="about-values__row">
                  <span className="about-values__index">{value.id}</span>
                  <h3 className="about-values__title">{value.title}</h3>
                  <p className="about-values__body">{value.body}</p>
                </article>
              </AnimatedContent>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section bg-bg" aria-labelledby="about-team">
        <div className="site-shell about-section__inner">
          <Reveal>
            <div className="about-section__head">
              <p className="type-kicker text-xs text-accent">
                {ABOUT_TEAM.kicker}
              </p>
              <h2 id="about-team" className="about-section__title">
                The people behind the stack
              </h2>
              <p className="about-section__lede">{ABOUT_TEAM.lede}</p>
            </div>
          </Reveal>

          <div className="about-team">
            {ABOUT_TEAM.members.map((member, index) => (
              <Reveal key={member.id} delay={index * 0.05}>
                <article className="about-team__card">
                  <div className="about-team__top">
                    <span className="about-team__avatar" aria-hidden>
                      {member.name.slice(0, 1)}
                    </span>
                    <div>
                      <h3 className="about-team__name">{member.name}</h3>
                      <p className="about-team__role">{member.role}</p>
                    </div>
                  </div>
                  <p className="about-team__bio">{member.bio}</p>
                  <ul className="about-team__focus">
                    {member.focus.map((chip) => (
                      <li key={chip} className="about-team__chip">
                        {chip}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="about-close">
        <div className="site-shell about-close__inner">
          <div>
            <h2 className="about-close__title">Build with Heyday</h2>
            <p className="about-close__lede">
              Tell us about your sites — we’ll map the right stack for sensing,
              monitoring and forecasting.
            </p>
          </div>
          <MarketingCta href="/contact" label="Contact us" />
        </div>
      </section>
    </>
  );
}
