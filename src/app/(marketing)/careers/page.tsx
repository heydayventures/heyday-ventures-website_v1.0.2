import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { MarketingCta } from "@/components/marketing/MarketingCta";
import { metadataForPageSlug } from "@/lib/seo";
import { getPageBySlug } from "@/lib/content";
import type { ParsedBlockContent } from "@/lib/validators/blocks";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("careers", {
    title: "Careers",
    description:
      "Join Heyday Ventures — build technology for solar and energy operations.",
  });
}

export default async function CareersPage() {
  let title = "Careers";
  let body =
    "We’re building products that matter for solar and energy teams. If you care about reliable systems, clear UX, and real-world impact, we’d like to hear from you.";

  try {
    const page = await getPageBySlug("careers");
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
      <PageHero
        title={title}
        description="Build with a team focused on technology that drives customer success."
      />
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <p className="max-w-3xl font-display text-2xl font-medium leading-snug tracking-tight text-text sm:text-3xl">
            {body}
          </p>
        </Reveal>
        <div className="mt-14 border-t border-border pt-10">
          <Reveal>
            <h2 className="font-display text-xl font-semibold text-text sm:text-2xl">
              Open conversations
            </h2>
            <p className="mt-3 max-w-2xl text-text-muted">
              We hire across engineering, product, field, and customer success as
              roles open. Share your background and interests — we’ll follow up
              when there’s a fit.
            </p>
            <div className="mt-8">
              <MarketingCta href="/contact" label="Send your interest" />
            </div>
          </Reveal>
        </div>
      </div>
    </>
  );
}
