import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { JsonLd } from "@/components/marketing/JsonLd";
import { ArticleBody } from "@/components/marketing/articles/ArticleText";
import { ArticleCard } from "@/components/marketing/articles/ArticleCard";
import {
  type Article,
  ARTICLE_AUTHOR,
  ARTICLE_KINDS,
  ARTICLES,
  articleHeadings,
  articleHref,
  formatArticleDate,
  readMinutes,
} from "@/lib/articles";
import { getSiteUrl } from "@/lib/site";

/** One news item, knowledge article or blog post. */
export function ArticlePage({ article }: { article: Article }) {
  const meta = ARTICLE_KINDS[article.kind];
  const base = getSiteUrl();
  const url = `${base}${articleHref(article)}`;
  const headings = articleHeadings(article);
  const more = [
    ...ARTICLES.filter((other) => other.kind === article.kind && other.slug !== article.slug),
    ...ARTICLES.filter((other) => other.kind !== article.kind),
  ].slice(0, 3);

  return (
    <article className="ar">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": meta.schemaType,
              headline: article.title,
              description: article.description,
              datePublished: article.published,
              dateModified: article.updated ?? article.published,
              image: [`${base}${article.image.src}`],
              url,
              mainEntityOfPage: url,
              author: { "@type": "Organization", name: ARTICLE_AUTHOR, url: base },
              publisher: { "@type": "Organization", name: "Heyday Ventures", url: base },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: meta.label, item: `${base}${meta.path}` },
                { "@type": "ListItem", position: 2, name: article.title, item: url },
              ],
            },
          ],
        }}
      />

      <header className="co-hero site-shell ar-head">
        <Link href={meta.path} className="ar-back">
          <ArrowLeft size={16} aria-hidden />
          {meta.label}
        </Link>
        <p className="co-kicker">{article.topic}</p>
        <h1 className="co-title ar-title">{article.title}</h1>
        <p className="co-lede">{article.description}</p>
        <p className="ar-meta ar-meta--head">
          <span>{ARTICLE_AUTHOR}</span>
          <time dateTime={article.published}>{formatArticleDate(article.published)}</time>
          {article.updated ? <span>Updated {formatArticleDate(article.updated)}</span> : null}
          <span>{readMinutes(article)} min read</span>
        </p>
        <figure className={`ar-hero ar-hero--${article.image.kind ?? "photo"}`}>
          <Image
            src={article.image.src}
            alt={article.image.alt}
            width={article.image.width}
            height={article.image.height}
            priority
            sizes="(min-width: 1024px) 60rem, 100vw"
          />
        </figure>
      </header>

      <div className="site-shell ar-layout">
        {headings.length > 2 ? (
          <nav className="ar-toc" aria-label="On this page">
            <p className="ar-aside__title">On this page</p>
            <ol>
              {headings.map((heading) => (
                <li key={heading.id}>
                  <a href={`#${heading.id}`}>{heading.text}</a>
                </li>
              ))}
            </ol>
          </nav>
        ) : (
          <span aria-hidden />
        )}

        <div className="ar-main">
          <ArticleBody body={article.body} />

          {article.related && article.related.length > 0 ? (
            <div className="ar-links">
              <p className="ar-aside__title">Related</p>
              <p className="ar-chips">
                {article.related.map((link) => (
                  <Link key={link.href} href={link.href}>
                    {link.label}
                    <ArrowUpRight size={13} aria-hidden />
                  </Link>
                ))}
              </p>
            </div>
          ) : null}

          {article.sources && article.sources.length > 0 ? (
            <div className="ar-links">
              <p className="ar-aside__title">Sources</p>
              <ul className="ar-sources">
                {article.sources.map((source) => (
                  <li key={source.href}>
                    <a href={source.href} target="_blank" rel="noopener noreferrer">
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="ar-cta">
            <div>
              <p className="ar-cta__title">Planning monitoring for a solar power plant?</p>
              <p className="ar-cta__text">Send us the site details or the tender and we will propose a station, logger and SCADA.</p>
            </div>
            <Link href="/contact" className="co-btn co-btn--primary">
              Talk to us
            </Link>
          </div>
        </div>
      </div>

      {more.length > 0 ? (
        <section className="co-section co-section--tint co-section--last" aria-labelledby="ar-more">
          <div className="site-shell">
            <header className="co-head">
              <p className="co-kicker">Keep reading</p>
              <h2 id="ar-more" className="co-h2">
                More from Heyday
              </h2>
            </header>
            <ul className="ar-grid ar-grid--flush">
              {more.map((other) => (
                <li key={`${other.kind}-${other.slug}`}>
                  <ArticleCard article={other} showKind headingLevel={3} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </article>
  );
}
