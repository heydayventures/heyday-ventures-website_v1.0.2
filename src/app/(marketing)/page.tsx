import type { Metadata } from "next";
import Link from "next/link";
import { HomeHero } from "@/components/marketing/HomeHero";
import { HomeProductGallery } from "@/components/marketing/HomeProductGallery";
import { HomeImpactStats } from "@/components/marketing/HomeImpactStats";
import { HomeContinueExploring } from "@/components/marketing/HomeContinueExploring";
import { HomeEventsRail } from "@/components/marketing/HomeEventsRail";
import { HomeClientsStrip } from "@/components/marketing/HomeClientsStrip";
import { EnergyLandscape } from "@/components/marketing/EnergyLandscape";
import { Reveal } from "@/components/motion/Reveal";
import { getPageBySlug } from "@/lib/content";
import { metadataForPageSlug } from "@/lib/seo";
import type { ParsedBlockContent } from "@/lib/validators/blocks";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("home", {
    title: "Heyday Ventures",
    description:
      "Sun SCADA, weather sensors, PV Analyzer, and Sky Insight solar forecasting — our technology, your success.",
  });
}

const FALLBACK_HERO = {
  headline: "Our technology. Your success.",
  subhead:
    "Sun SCADA, weather sensors, PV analytics, and solar forecasting built for reliable energy operations.",
  ctaLabel: "Talk to us",
  ctaHref: "/contact",
};

export default async function HomePage() {
  const page = await getPageBySlug("home");
  const heroBlock = page?.blocks.find((b) => b.key === "hero");
  const hero =
    heroBlock?.type === "HERO"
      ? (heroBlock.content as ParsedBlockContent["HERO"])
      : FALLBACK_HERO;

  return (
    <>
      <HomeHero
        headline={hero.headline}
        subhead={hero.subhead}
        ctaLabel={hero.ctaLabel}
        ctaHref={hero.ctaHref}
      />

      <section className="border-t border-hairline bg-elevated">
        <div className="mx-auto w-full max-w-[min(100%,90rem)] px-[clamp(0.85rem,2.5vw,1.75rem)] py-14 sm:py-16">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                  Across the energy value chain
                </p>
                <h2 className="mt-3 max-w-3xl font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
                  From sky to grid, one connected stack
                </h2>
                <p className="mt-3 max-w-2xl text-sm text-text-muted sm:text-base">
                  Measure, generate, transmit, store, control and consume. See where each Heyday product
                  sits as energy and data move through the chain.
                </p>
              </div>
              <Link
                href="/solutions"
                className="text-sm font-semibold text-text-muted transition-colors hover:text-accent"
              >
                All solutions →
              </Link>
            </div>
          </Reveal>

          <div className="mt-8 sm:mt-10">
            <EnergyLandscape />
          </div>
        </div>
      </section>

      <section className="border-t border-hairline bg-bg">
        <div className="mx-auto w-full max-w-[min(100%,90rem)] px-[clamp(0.85rem,2.5vw,1.75rem)] py-14 sm:py-16">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                  Product line
                </p>
                <h2 className="mt-3 max-w-3xl font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
                  Featured systems
                </h2>
              </div>
              <Link
                href="/products"
                className="text-sm font-semibold text-text-muted transition-colors hover:text-accent"
              >
                See all products →
              </Link>
            </div>
          </Reveal>

          <div className="mt-8 sm:mt-10">
            <HomeProductGallery />
          </div>

          <div className="mt-14 sm:mt-16">
            <Reveal>
              <HomeImpactStats />
            </Reveal>
          </div>

          <div className="mt-14 overflow-visible sm:mt-16">
            <Reveal>
              <HomeContinueExploring />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="overflow-visible border-t border-hairline bg-elevated">
        <div className="mx-auto w-full max-w-[min(100%,90rem)] overflow-visible px-[clamp(0.85rem,2.5vw,1.75rem)] py-14 sm:py-16">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                  Exhibitions
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
                  Where we exhibit
                </h2>
                <p className="mt-3 max-w-xl text-sm text-text-muted sm:text-base">
                  Upcoming shows and past exhibitions — meet the team on the floor.
                </p>
              </div>
              <Link
                href="/contact"
                className="text-sm font-semibold text-text-muted transition-colors hover:text-accent"
              >
                Request a meeting →
              </Link>
            </div>
          </Reveal>

          <div className="mt-6 overflow-visible sm:mt-8">
            <HomeEventsRail />
          </div>
        </div>
      </section>

      <HomeClientsStrip />
    </>
  );
}
