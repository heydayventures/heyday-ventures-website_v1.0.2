import type { ReactNode } from "react";
import { PageHero } from "@/components/marketing/PageHero";
import { Reveal } from "@/components/motion/Reveal";

export type LegalSection = {
  heading: string;
  body: ReactNode;
};

export function LegalDoc({
  title,
  description,
  updated,
  sections,
}: {
  title: string;
  description: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <PageHero title={title} description={description} />
      <div className="site-shell py-14 sm:py-16">
        <div className="mx-auto max-w-3xl">
        <p className="text-sm text-text-muted">Last updated: {updated}</p>
        <div className="mt-10 space-y-10">
          {sections.map((section, i) => (
            <Reveal key={section.heading} delay={i * 0.04}>
              <section>
                <h2 className="font-display text-xl font-semibold tracking-tight text-text sm:text-2xl">
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-text-muted sm:text-base">
                  {section.body}
                </div>
              </section>
            </Reveal>
          ))}
        </div>
        <p className="mt-12 border-t border-border pt-6 text-sm text-text-muted">
          Questions? Contact{" "}
          <a
            href="mailto:support@heydayventures.co.in"
            className="font-medium text-accent hover:brightness-110"
          >
            support@heydayventures.co.in
          </a>
          .
        </p>
        </div>
      </div>
    </>
  );
}
