import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/marketing/PageHero";
import { MarketingCta } from "@/components/marketing/MarketingCta";
import { Reveal } from "@/components/motion/Reveal";
import { INDUSTRIES, getIndustry } from "@/lib/site-nav";

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const industry = getIndustry(slug);
  if (!industry) return { title: "Industry" };
  return { title: industry.label, description: industry.description };
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = getIndustry(slug);
  if (!industry) notFound();

  return (
    <>
      <PageHero title={industry.label} description={industry.description}>
        <MarketingCta href="/contact" label="Talk to an engineer" />
      </PageHero>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.2fr_1fr] lg:items-start">
        <Reveal>
          <span className="block aspect-[16/10] overflow-hidden rounded-2xl shadow-[var(--shadow-rail-card)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={industry.image} alt="" className="size-full object-cover" />
          </span>
        </Reveal>
        <Reveal delay={0.05}>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Products used
          </p>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {industry.products.map((product) => (
              <li key={product.href}>
                <Link
                  href={product.href}
                  className="flex items-center justify-between py-4 font-display text-lg font-semibold text-text transition-colors hover:text-accent"
                >
                  {product.label}
                  <span aria-hidden className="text-accent">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </>
  );
}
