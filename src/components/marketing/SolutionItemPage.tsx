import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { Breadcrumbs } from "@/components/marketing/catalog/Breadcrumbs";
import { JsonLd } from "@/components/marketing/JsonLd";
import { Reveal } from "@/components/motion/Reveal";
import type { Solution } from "@/lib/site-nav";
import { type SolutionItemContent, solutionItemHref } from "@/lib/solution-items";
import { getSiteUrl } from "@/lib/site";

/**
 * One item of a solution (e.g. URS > CMS): what it is for, what it does,
 * who uses it, the Heyday product behind it, FAQ and the other items of the
 * same solution. Section order and spacing follow SolutionPage.
 */
export function SolutionItemPage({
  solution,
  itemId,
  content,
}: {
  solution: Solution;
  itemId: string;
  content: SolutionItemContent;
}) {
  const base = getSiteUrl();
  const path = `/solutions/${solution.slug}/${itemId}`;
  const item = solution.items.find((entry) => entry.id === itemId);
  const siblings = solution.items.filter((entry) => entry.id !== itemId);
  const contactHref = `/contact?topic=demo&product=${encodeURIComponent(`${solution.label}: ${item?.label ?? content.title}`)}`;

  return (
    <article className="sl">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Service",
              name: content.title,
              description: content.seoDescription,
              url: `${base}${path}`,
              areaServed: "IN",
              isRelatedTo: { "@type": "Service", name: solution.label, url: `${base}/solutions/${solution.slug}` },
              provider: { "@type": "Organization", name: "Heyday Ventures", url: base },
            },
            {
              "@type": "FAQPage",
              mainEntity: content.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.q,
                acceptedAnswer: { "@type": "Answer", text: faq.a },
              })),
            },
          ],
        }}
      />

      <Breadcrumbs
        className="site-shell pt-24 sm:pt-28"
        items={[
          { label: "Solutions", href: "/solutions" },
          { label: solution.label, href: `/solutions/${solution.slug}` },
          { label: item?.label ?? content.title, href: path },
        ]}
      />

      {/* Hero */}
      <section className="co-hero co-hero--after-crumbs site-shell" aria-labelledby="si-title">
        <div className="sl-hero">
          <div>
            <p className="co-kicker">
              {solution.label} · {item?.label ?? content.title}
            </p>
            <h1 id="si-title" className="co-title sl-title">
              {content.title}
            </h1>
            <p className="co-lede">{content.lede}</p>
            <div className="co-actions">
              <Link href={contactHref} className="co-btn co-btn--primary">
                Talk to an engineer <ArrowRight size={16} aria-hidden />
              </Link>
              <Link href={content.product.href} className="co-btn">
                See {content.product.name}
              </Link>
            </div>
            <p className="si-module">
              <span>{content.product.relation}</span>
            </p>
          </div>
          <figure className={`sl-hero__media sl-hero__media--${content.image.kind ?? "photo"}`}>
            <Image
              src={content.image.src}
              alt={content.image.alt}
              width={content.image.width}
              height={content.image.height}
              priority
              sizes="(min-width: 1024px) 44vw, 100vw"
            />
          </figure>
        </div>
      </section>

      {/* What it's used for */}
      <section className="co-section" aria-labelledby="si-uses">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">What it&apos;s used for</p>
              <h2 id="si-uses" className="co-h2">
                Where {item?.label ?? "it"} earns its place
              </h2>
            </header>
          </Reveal>
          <ul className="si-uses">
            {content.uses.map((use, index) => (
              <li key={use.title} className="sl-item">
                <span className="si-uses__num" aria-hidden>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{use.title}</h3>
                <p className="sl-item__body">{use.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* What it does + who it's for */}
      <section className="co-section" aria-labelledby="si-does">
        <div className="site-shell si-split">
          <div>
            <Reveal>
              <header className="co-head">
                <p className="co-kicker">What it does</p>
                <h2 id="si-does" className="co-h2">
                  Capabilities
                </h2>
              </header>
            </Reveal>
            <ul className="sl-points si-caps">
              {content.capabilities.map((line) => (
                <li key={line}>
                  <Check size={15} aria-hidden />
                  {line}
                </li>
              ))}
            </ul>
          </div>
          <aside className="si-aside" aria-label="Who it is for and the product behind it">
            <p className="co-kicker">Who it&apos;s for</p>
            <ul className="si-audience">
              {content.audience.map((who) => (
                <li key={who}>{who}</li>
              ))}
            </ul>
            <div className="si-product">
              <p className="co-kicker">Heyday product</p>
              <Link href={content.product.href} className="si-product__link">
                <strong>{content.product.name}</strong>
                <span>{content.product.relation}</span>
                <ArrowUpRight size={18} aria-hidden />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* FAQ */}
      <section className="co-section" aria-labelledby="si-faq">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">Questions</p>
              <h2 id="si-faq" className="co-h2">
                Frequently asked questions
              </h2>
            </header>
          </Reveal>
          <div className="sl-faq">
            {content.faqs.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
          {content.sources && content.sources.length > 0 ? (
            <p className="sl-sources">
              <span>Sources</span>
              {content.sources.map((source) => (
                <a key={source.href} href={source.href} target="_blank" rel="noopener noreferrer">
                  {source.label}
                  <ArrowUpRight size={13} aria-hidden />
                </a>
              ))}
            </p>
          ) : null}
        </div>
      </section>

      {/* The rest of the solution */}
      <section className="co-section" aria-labelledby="si-more">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">Part of {solution.label}</p>
              <h2 id="si-more" className="co-h2">
                The rest of the solution
              </h2>
            </header>
          </Reveal>
          <ul className="si-siblings">
            {siblings.map((sibling) => (
              <li key={sibling.id}>
                <Link href={solutionItemHref(solution.slug, sibling.id)} className="si-sibling">
                  <strong>
                    {sibling.label}
                    <ArrowUpRight size={16} aria-hidden />
                  </strong>
                  <span>{sibling.body}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={`/solutions/${solution.slug}`} className="si-back">
            <ArrowLeft size={16} aria-hidden />
            {solution.label} overview
          </Link>
        </div>
      </section>

      {/* Call to action */}
      <section className="co-section co-section--last" aria-labelledby="si-cta">
        <div className="site-shell">
          <div className="sl-cta">
            <div>
              <h2 id="si-cta" className="co-h2">
                Planning {item?.label ?? "this"} for your site?
              </h2>
              <p className="co-sublede">
                Send us the site details or the tender and we will come back with a scope, a quote and a plan.
              </p>
            </div>
            <div className="co-actions">
              <Link href={contactHref} className="co-btn co-btn--primary">
                Talk to an engineer <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
