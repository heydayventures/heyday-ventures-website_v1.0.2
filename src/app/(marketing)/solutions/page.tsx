import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/marketing/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { MarketingCta } from "@/components/marketing/MarketingCta";
import { metadataForPageSlug } from "@/lib/seo";
import { SOLUTIONS } from "@/lib/site-nav";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("solutions", {
    title: "Solutions",
    description:
      "Unified renewable solutions, PM-KUSUM, electrical panels, water, industrial IoT and infrastructure monitoring from Heyday Ventures.",
  });
}

export default function SolutionsPage() {
  return (
    <>
      <PageHero
        title="Solutions that fit how plants run"
        description="Combine hardware, analytics, and software into stacks operators can trust — from the field to the control room."
      />

      <section className="border-t border-border bg-surface">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-14 sm:grid-cols-2 sm:px-6 sm:py-16 lg:grid-cols-3">
          {SOLUTIONS.map((solution) => (
            <Reveal key={solution.slug}>
              <article className="neu-rail-card flex h-full flex-col rounded-2xl p-6">
                <h2 className="font-display text-xl font-semibold tracking-tight text-text">
                  {solution.label}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-text-muted">
                  {solution.description}
                </p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {solution.items.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-full border border-border px-2.5 py-0.5 text-xs font-medium text-text-muted"
                    >
                      {item.label}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/solutions/${solution.slug}`}
                  className="mt-auto inline-flex pt-5 text-sm font-semibold text-accent"
                >
                  View solution →
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-text">
              Need a tailored stack?
            </h2>
            <p className="mt-2 max-w-xl text-text-muted">
              Tell us about your sites — we’ll map sensing, SCADA, and forecasting to your goals.
            </p>
          </div>
          <MarketingCta href="/contact" label="Contact us" />
        </div>
      </section>
    </>
  );
}
