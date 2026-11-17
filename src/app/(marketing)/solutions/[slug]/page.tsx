import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/marketing/PageHero";
import { MarketingCta } from "@/components/marketing/MarketingCta";
import { Reveal } from "@/components/motion/Reveal";
import { SOLUTIONS, getSolution } from "@/lib/site-nav";

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) return { title: "Solution" };
  return { title: solution.label, description: solution.description };
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) notFound();

  return (
    <>
      <PageHero title={solution.label} description={solution.description}>
        <MarketingCta href="/contact" label="Discuss this solution" />
      </PageHero>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <ul className="divide-y divide-border border-y border-border">
          {solution.items.map((item, i) => (
            <li
              key={item.id}
              id={item.id}
              className="grid scroll-mt-28 gap-3 py-7 sm:grid-cols-[16rem_1fr] sm:items-baseline sm:gap-8"
            >
              <Reveal delay={i * 0.05}>
                <h2 className="font-display text-lg font-semibold tracking-tight text-text">
                  {item.label}
                </h2>
              </Reveal>
              <Reveal delay={i * 0.05 + 0.04}>
                <p className="text-base text-text-muted sm:text-lg">{item.body}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
