import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AddToBomButton } from "./AddToBomButton";
import type { CategoryItem } from "./CategoryGrid";
import { BayArt } from "./ProductArt";

/**
 * Software platforms as alternating showcase rows: a large screen in a
 * window frame on one side, the platform's role, summary and facts on the
 * other. Screens are what sell software, so they get the room.
 */
export function SoftwareShowcase({ items }: { items: CategoryItem[] }) {
  return (
    <ol className="soft-rows">
      {items.map((item, index) => (
        <li key={item.slug} className="soft-row">
          <Link href={item.href} className="soft-row__screen" tabIndex={-1} aria-hidden>
            <span className="soft-row__chrome">
              <i />
              <i />
              <i />
              <em>{item.name}</em>
            </span>
            <span className="soft-row__shot">
              {item.image ? (
                <Image
                  src={item.image.src}
                  alt=""
                  width={item.image.width ?? 1024}
                  height={item.image.height ?? 600}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className={item.image.fit === "contain" ? "is-contain" : undefined}
                />
              ) : (
                <BayArt kind={item.drawing} />
              )}
            </span>
          </Link>
          <div className="soft-row__text">
            <p className="soft-row__index">
              {String(index + 1).padStart(2, "0")} · {item.kicker}
            </p>
            <h2>
              <Link href={item.href}>{item.name}</Link>
            </h2>
            <p className="soft-row__summary">{item.summary}</p>
            {item.facts.length > 0 ? (
              <dl className="soft-row__facts">
                {item.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <div className="soft-row__actions">
              <Link href={item.href} className="pdp-btn pdp-btn--primary">
                {item.cta}
                <ArrowRight size={16} aria-hidden />
              </Link>
              <AddToBomButton productId={item.slug} sku={item.sku} name={item.name} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
