import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { JsonLd } from "@/components/marketing/JsonLd";
import { StationKits } from "@/components/marketing/catalog/StationKits";
import { Reveal } from "@/components/motion/Reveal";
import type { Solution } from "@/lib/site-nav";
import type { SolutionContent } from "@/lib/solutions-content";
import { solutionKits } from "@/lib/station-kits";
import { hasItemPage } from "@/lib/solution-items";
import { getSiteUrl } from "@/lib/site";

/**
 * A live solution page: hero with proof points, what's included (one card per
 * menu item, each with its #anchor), how it works, optional dated context,
 * quote kits, why Heyday, FAQ and a contact call to action.
 */
export function SolutionPage({ solution, content }: { solution: Solution; content: SolutionContent }) {
  const base = getSiteUrl();
  const url = `${base}/solutions/${solution.slug}`;
  const kits = content.kits ? solutionKits(content.kits) : [];
  const contactHref = `/contact?topic=demo&product=${encodeURIComponent(solution.label)}`;

  return (
    <article className="sl">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Service",
              name: solution.label,
              description: content.seoDescription,
              url,
              areaServed: "IN",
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
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Solutions", item: `${base}/solutions` },
                { "@type": "ListItem", position: 2, name: solution.label, item: url },
              ],
            },
          ],
        }}
      />

      {/* Hero */}
      <section className="co-hero site-shell" aria-labelledby="sl-title">
        <div className="sl-hero">
          <div>
            <p className="co-kicker">{content.kicker}</p>
            <h1 id="sl-title" className="co-title sl-title">
              {content.title}
            </h1>
            <p className="co-lede">{content.lede}</p>
            <div className="co-actions">
              <Link href={contactHref} className="co-btn co-btn--primary">
                Talk to an engineer <ArrowRight size={16} aria-hidden />
              </Link>
              {kits.length > 0 ? (
                <a href="#kits" className="co-btn">
                  See the kits
                </a>
              ) : (
                <a href="#included" className="co-btn">
                  What&apos;s included
                </a>
              )}
            </div>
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
        <ul className="sl-facts" aria-label="At a glance">
          {content.facts.map((fact) => (
            <li key={fact.label}>
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* What's included */}
      <section id="included" className="co-section sl-anchor" aria-labelledby="sl-included">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">What&apos;s included</p>
              <h2 id="sl-included" className="co-h2">
                What a {solution.label} system includes
              </h2>
              <p className="co-sublede">{solution.description}</p>
            </header>
          </Reveal>
          <ul className="sl-items">
            {solution.items.map((item) => {
              const extra = content.items[item.id];
              return (
                <li key={item.id} id={item.id} className="sl-item sl-anchor">
                  <div className="sl-item__head">
                    <h3>{item.label}</h3>
                    {item.tag ? <span className="sl-tag">{item.tag}</span> : null}
                  </div>
                  <p className="sl-item__body">{extra?.detail ?? item.body}</p>
                  {extra ? (
                    <>
                      <ul className="sl-points">
                        {extra.points.map((point) => (
                          <li key={point}>
                            <Check size={14} aria-hidden />
                            {point}
                          </li>
                        ))}
                      </ul>
                      <p className="sl-uses">
                        <span>Uses</span>
                        {extra.products.map((product) => (
                          <Link key={product.href} href={product.href}>
                            {product.label}
                            <ArrowUpRight size={13} aria-hidden />
                          </Link>
                        ))}
                      </p>
                    </>
                  ) : null}
                  {hasItemPage(solution.slug, item.id) ? (
                    <Link href={`/solutions/${solution.slug}/${item.id}`} className="sl-item__more">
                      More about {item.label} <ArrowRight size={15} aria-hidden />
                    </Link>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section className="co-section" aria-labelledby="sl-how">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">How it works</p>
              <h2 id="sl-how" className="co-h2">
                {content.steps.title}
              </h2>
              {content.steps.lead ? <p className="co-sublede">{content.steps.lead}</p> : null}
            </header>
          </Reveal>
          <ol className="co-steps">
            {content.steps.list.map((step, index) => (
              <li key={step.title} className="co-step">
                <span className="co-step__node" aria-hidden>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Dated context, e.g. scheme status */}
      {content.context ? (
        <section className="co-section" aria-labelledby="sl-context">
          <div className="site-shell">
            <Reveal>
              <header className="co-head">
                <p className="co-kicker">{content.context.asOf}</p>
                <h2 id="sl-context" className="co-h2">
                  {content.context.title}
                </h2>
              </header>
            </Reveal>
            <dl className="sl-context">
              {content.context.list.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.body}</dd>
                </div>
              ))}
            </dl>
            <p className="sl-sources">
              <span>Sources</span>
              {content.context.sources.map((source) => (
                <a key={source.href} href={source.href} target="_blank" rel="noopener noreferrer">
                  {source.label}
                  <ArrowUpRight size={13} aria-hidden />
                </a>
              ))}
            </p>
          </div>
        </section>
      ) : null}

      {/* Kits */}
      {kits.length > 0 ? (
        <section id="kits" className="co-section sl-anchor" aria-label="Kits">
          <div className="site-shell">
            <StationKits
              kits={kits}
              title={`${solution.label} kits`}
              lead="Add a complete kit to your quote list in one click. Change quantities in the list, then send one request."
            />
          </div>
        </section>
      ) : null}

      {/* Why Heyday */}
      <section className="co-section" aria-labelledby="sl-why">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">Why Heyday</p>
              <h2 id="sl-why" className="co-h2">
                {content.why.title}
              </h2>
            </header>
          </Reveal>
          <ul className="sl-why">
            {content.why.list.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="co-section" aria-labelledby="sl-faq">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">Questions</p>
              <h2 id="sl-faq" className="co-h2">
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
        </div>
      </section>

      {/* Call to action */}
      <section className="co-section co-section--last" aria-labelledby="sl-cta">
        <div className="site-shell">
          <div className="sl-cta">
            <div>
              <h2 id="sl-cta" className="co-h2">
                Planning a {solution.label} project?
              </h2>
              <p className="co-sublede">Send us the site details or the tender and we will come back with a kit, a quote and a delivery plan.</p>
            </div>
            <div className="co-actions">
              <Link href={contactHref} className="co-btn co-btn--primary">
                Talk to an engineer <ArrowRight size={16} aria-hidden />
              </Link>
              <Link href="/solutions" className="co-btn">
                All solutions
              </Link>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
