import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { JsonLd } from "@/components/marketing/JsonLd";
import { buildMetadata } from "@/lib/seo";
import { SOLUTIONS } from "@/lib/site-nav";
import { SOLUTION_CONTENT } from "@/lib/solutions-content";
import { getSiteUrl } from "@/lib/site";
import "@/components/marketing/CompanyPages.css";
import "@/components/marketing/SolutionsPage.css";

export const metadata: Metadata = buildMetadata({
  title: "Solutions for solar power plants: PM-KUSUM, SCADA and IoT",
  description:
    "Heyday Ventures solutions: weather monitoring and SCADA for PM-KUSUM solar power plants, the Unified Renewable Solution for plant and fleet operations, and industrial IoT monitoring.",
  path: "/solutions",
});

/** Solutions with a full page, in menu order. The rest are still "coming soon". */
const LIVE = SOLUTIONS.filter((solution) => SOLUTION_CONTENT[solution.slug]);

export default function SolutionsPage() {
  const base = getSiteUrl();
  return (
    <div className="sl">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Solutions",
          url: `${base}/solutions`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: LIVE.map((solution, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: `${base}/solutions/${solution.slug}`,
              name: solution.label,
            })),
          },
        }}
      />
      <section className="co-hero site-shell" aria-labelledby="sl-hub-title">
        <p className="co-kicker">Solutions</p>
        <h1 id="sl-hub-title" className="co-title sl-title">
          Complete systems for solar power plants and connected sites
        </h1>
        <p className="co-lede">
          Each solution combines our sensors, HS-DL loggers and software into one system, specified, supplied and
          commissioned by the same team.
        </p>
      </section>
      <section className="site-shell co-section--last" aria-label="All solutions">
        <ul className="sl-hub">
          {LIVE.map((solution) => {
            const content = SOLUTION_CONTENT[solution.slug];
            return (
              <li key={solution.slug}>
                <Link href={`/solutions/${solution.slug}`} className="sl-hub__card">
                  <span className={`sl-hub__media sl-hub__media--${content.image.kind ?? "photo"}`}>
                    <Image
                      src={content.image.src}
                      alt=""
                      width={content.image.width}
                      height={content.image.height}
                      sizes="(min-width: 900px) 33vw, 100vw"
                    />
                  </span>
                  <span className="sl-hub__body">
                    <h2>
                      {solution.label}
                      <ArrowUpRight size={18} aria-hidden />
                    </h2>
                    <p>{solution.summary} {solution.description}</p>
                    <span className="sl-hub__chips">
                      {solution.items.slice(0, 4).map((item) => (
                        <span key={item.id}>{item.label}</span>
                      ))}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="sl-cta" style={{ marginTop: "2.5rem" }}>
          <div>
            <h2 className="co-h2">Not sure which fits?</h2>
            <p className="co-sublede">Tell us about the site and we will suggest the right combination.</p>
          </div>
          <Link href="/contact?topic=demo" className="co-btn co-btn--primary">
            Talk to an engineer <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  );
}
