import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/marketing/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { MarketingCta } from "@/components/marketing/MarketingCta";
import { metadataForPageSlug } from "@/lib/seo";
import { INDUSTRIES } from "@/lib/site-nav";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("industries", {
    title: "Industries",
    description:
      "Heyday Ventures technology for solar, energy management, wind, agriculture, meteorological and defence operations.",
  });
}

export default function IndustriesPage() {
  return (
    <>
      <PageHero
        title="Built for real energy operations"
        description="From utility solar to weather networks and defence sites — systems designed for the people who run them day to day."
      />

      <section className="border-t border-border bg-surface">
        <div className="mx-auto grid w-full max-w-6xl gap-x-6 gap-y-10 px-4 py-14 sm:grid-cols-2 sm:px-6 sm:py-16 lg:grid-cols-3">
          {INDUSTRIES.map((industry) => (
            <Reveal key={industry.slug}>
              <Link href={`/industries/${industry.slug}`} className="group block">
                <span className="block aspect-[16/10] overflow-hidden rounded-2xl shadow-[var(--shadow-rail-card)] transition-shadow duration-300 group-hover:shadow-[var(--shadow-rail-card-hover)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={industry.image}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </span>
                <h2 className="mt-4 font-display text-xl font-bold uppercase tracking-tight text-text transition-colors group-hover:text-accent">
                  {industry.label}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                  {industry.description}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-text">
              Talk through your sites
            </h2>
            <p className="mt-2 max-w-xl text-text-muted">
              Share your portfolio goals — we’ll map the right sensing and software stack.
            </p>
          </div>
          <MarketingCta href="/contact" label="Contact us" />
        </div>
      </section>
    </>
  );
}
