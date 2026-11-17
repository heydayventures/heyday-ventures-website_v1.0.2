import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { MarketingCta } from "@/components/marketing/MarketingCta";
import { metadataForPageSlug } from "@/lib/seo";
import { getPageBySlug } from "@/lib/content";
import type { ParsedBlockContent } from "@/lib/validators/blocks";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("about", {
    title: "About Us",
    description:
      "Heyday Ventures delivers solar SCADA, weather sensing, PV analytics, and forecasting technology.",
  });
}

const FALLBACK =
  "Heyday Ventures builds technology that helps energy operators monitor, analyze, and forecast with confidence — so your success is powered by systems you can trust.";

const PILLARS = [
  {
    title: "Solar operations focus",
    body: "Products shaped around plant reality — SCADA, sensing, analysis, and forecasts that operators can use.",
  },
  {
    title: "Reliable engineering",
    body: "Designs that respect uptime, data quality, and the constraints of industrial sites.",
  },
  {
    title: "Partnership mindset",
    body: "We work with teams who need clarity from field data through to operational decisions.",
  },
] as const;

export default async function AboutPage() {
  let title = "About Us";
  let body = FALLBACK;
  try {
    const page = await getPageBySlug("about");
    const block = page?.blocks.find((b) => b.key === "intro");
    if (block?.type === "TEXT_BLOCK") {
      const content = block.content as ParsedBlockContent["TEXT_BLOCK"];
      title = content.title || title;
      body = content.body || body;
    }
  } catch {
    // fallback
  }

  return (
    <>
      <PageHero title={title} description="Our technology. Your success." />
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <p className="max-w-3xl font-display text-2xl font-medium leading-snug tracking-tight text-text sm:text-3xl">
            {body}
          </p>
        </Reveal>

        <ul className="mt-16 divide-y divide-border border-y border-border">
          {PILLARS.map((item, i) => (
            <li key={item.title} className="grid gap-3 py-8 sm:grid-cols-[5rem_1fr] sm:gap-8">
              <Reveal delay={i * 0.05}>
                <span className="font-display text-sm font-semibold tracking-[0.2em] text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </Reveal>
              <Reveal delay={i * 0.05 + 0.04}>
                <h2 className="font-display text-xl font-semibold text-text sm:text-2xl">
                  {item.title}
                </h2>
                <p className="mt-2 max-w-2xl text-text-muted">{item.body}</p>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal className="mt-14">
          <MarketingCta href="/contact" label="Work with our team" />
        </Reveal>
      </div>
    </>
  );
}
