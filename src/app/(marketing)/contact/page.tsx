import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { ContactForm } from "@/components/marketing/ContactForm";
import { Reveal } from "@/components/motion/Reveal";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Heyday Ventures about Sun SCADA, sensors, PV Analyzer, or Sky Insight.",
};

const TIPS = [
  "Product interest (Sun SCADA, Weather Sensors, PV Analyzer, Sky Insight)",
  "Site type and location",
  "Monitoring or forecasting outcomes you need",
  "Timeline",
] as const;

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Contact Us"
        description="Tell us about your site, product interest, or partnership — we’ll route you to the right team."
      />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <h2 className="font-display text-xl font-semibold text-text sm:text-2xl">
            What helps us respond faster
          </h2>
          <ul className="mt-8 divide-y divide-border border-y border-border">
            {TIPS.map((tip, i) => (
              <li
                key={tip}
                className="grid grid-cols-[3.5rem_1fr] items-baseline gap-4 py-5 text-sm text-text-muted sm:text-base"
              >
                <span className="font-display text-xs font-semibold tracking-[0.18em] text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.08}>
          <ContactForm />
        </Reveal>
      </div>
    </>
  );
}
