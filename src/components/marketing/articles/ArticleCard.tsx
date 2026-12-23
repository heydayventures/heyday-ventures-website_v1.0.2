import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { type Article, ARTICLE_KINDS, articleHref, formatArticleDate, readMinutes } from "@/lib/articles";

/**
 * Card for one article. All cards share a 16:10 frame; photos and product
 * shots are 16:10 already, and a software capture sits whole in a screen frame.
 */
export function ArticleCard({
  article,
  featured = false,
  showKind = false,
  headingLevel = 2,
}: {
  article: Article;
  featured?: boolean;
  /** Show "News", "Blog"… on the card (for mixed lists). */
  showKind?: boolean;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <Link href={articleHref(article)} className={featured ? "ar-card ar-card--featured" : "ar-card"}>
      <span className={`ar-card__media ar-card__media--${article.image.kind ?? "photo"}`}>
        <Image
          src={article.image.src}
          alt=""
          width={article.image.width}
          height={article.image.height}
          sizes={featured ? "(min-width: 1024px) 55vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
        />
      </span>
      <span className="ar-card__body">
        <span className="ar-meta">
          <span className="ar-meta__topic">{showKind ? ARTICLE_KINDS[article.kind].singular : article.topic}</span>
          <time dateTime={article.published}>{formatArticleDate(article.published)}</time>
          <span>{readMinutes(article)} min read</span>
        </span>
        <Heading className="ar-card__title">
          {article.title}
          <ArrowUpRight size={18} aria-hidden className="ar-card__arrow" />
        </Heading>
        <span className="ar-card__text">{article.description}</span>
      </span>
    </Link>
  );
}
