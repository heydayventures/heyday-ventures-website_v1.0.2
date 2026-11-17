import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { HomeResourcesRail } from "@/components/marketing/HomeResourcesRail";
import { MarketingCta } from "@/components/marketing/MarketingCta";
import { metadataForPageSlug } from "@/lib/seo";
import { getPageBySlug } from "@/lib/content";
import type { ParsedBlockContent } from "@/lib/validators/blocks";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("downloads", {
    title: "Downloads",
    description: "Datasheets and resources from Heyday Ventures.",
  });
}

export default async function DownloadsPage() {
  let title = "Downloads";
  let body =
    "Datasheets, brochures, sample reports, and integration guides for EPCs, operators, and partners.";

  const page = await getPageBySlug("downloads");
  const block = page?.blocks.find((b) => b.key === "intro");
  if (block?.type === "TEXT_BLOCK") {
    const content = block.content as ParsedBlockContent["TEXT_BLOCK"];
    title = content.title || title;
    body = content.body || body;
  }

  return (
    <>
      <PageHero
        title={title}
        description="Datasheets, brochures, and technical resources."
      />
      <div className="mx-auto max-w-[min(100%,90rem)] px-[clamp(0.85rem,2.5vw,1.75rem)] py-10 sm:py-12">
        <Reveal>
          <p className="max-w-3xl text-base leading-relaxed text-text-muted sm:text-lg">
            {body}
          </p>
        </Reveal>
      </div>
      <HomeResourcesRail showLibraryLink={false} />
      <div className="mx-auto max-w-[min(100%,90rem)] px-[clamp(0.85rem,2.5vw,1.75rem)] pb-16">
        <Reveal>
          <div className="mt-2 border-t border-border pt-10">
            <p className="max-w-xl text-text-muted">
              Need a pack that isn&apos;t listed yet? Tell us the project and
              we&apos;ll send the latest materials.
            </p>
            <div className="mt-8">
              <MarketingCta href="/contact" label="Request a datasheet" />
            </div>
          </div>
        </Reveal>
      </div>
    </>
  );
}
