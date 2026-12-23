import Link from "next/link";
import { JsonLd } from "@/components/marketing/JsonLd";
import { ArticleCard } from "@/components/marketing/articles/ArticleCard";
import { type ArticleKind, ARTICLE_KINDS, articleHref, articlesOf } from "@/lib/articles";
import { getSiteUrl } from "@/lib/site";

const KIND_ORDER: readonly ArticleKind[] = ["news", "knowledge", "blog"];

/** /news, /knowledge and /blogs: hero, a switch between the three, newest article featured, then the rest. */
export function ArticleIndex({ kind }: { kind: ArticleKind }) {
  const meta = ARTICLE_KINDS[kind];
  const [latest, ...rest] = articlesOf(kind);
  const base = getSiteUrl();

  return (
    <div className="ar">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: meta.title,
          description: meta.seoDescription,
          url: `${base}${meta.path}`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: articlesOf(kind).map((article, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: `${base}${articleHref(article)}`,
              name: article.title,
            })),
          },
        }}
      />

      <section className="co-hero site-shell" aria-labelledby="ar-index-title">
        <p className="co-kicker">{meta.kicker}</p>
        <h1 id="ar-index-title" className="co-title ar-index__title">
          {meta.title}
        </h1>
        <p className="co-lede">{meta.lede}</p>
        <nav className="ar-switch" aria-label="News, knowledge and blogs">
          {KIND_ORDER.map((other) => (
            <Link
              key={other}
              href={ARTICLE_KINDS[other].path}
              className="ar-switch__link"
              aria-current={other === kind ? "page" : undefined}
            >
              {ARTICLE_KINDS[other].label}
            </Link>
          ))}
        </nav>
      </section>

      <section className="site-shell co-section--last" aria-label={meta.label}>
        {latest ? (
          <>
            <ArticleCard article={latest} featured />
            {rest.length > 0 ? (
              <ul className="ar-grid">
                {rest.map((article) => (
                  <li key={article.slug}>
                    <ArticleCard article={article} />
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        ) : (
          <p className="co-sublede">Nothing published here yet.</p>
        )}
      </section>
    </div>
  );
}
