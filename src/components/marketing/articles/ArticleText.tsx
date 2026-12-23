import Link from "next/link";
import type { ReactNode } from "react";
import { headingId } from "@/lib/articles";

/** Renders [label](href) links and **bold** inside one line of article text. */
export function InlineText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const key = match.index;
    if (match[1] !== undefined) {
      const href = match[2];
      parts.push(
        href.startsWith("/") ? (
          <Link key={key} href={href}>
            {match[1]}
          </Link>
        ) : (
          <a key={key} href={href} target="_blank" rel="noopener noreferrer">
            {match[1]}
          </a>
        ),
      );
    } else {
      parts.push(<strong key={key}>{match[3]}</strong>);
    }
    last = pattern.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

/** One body block: heading, bullet or numbered list, note or paragraph (format in lib/articles.ts). */
function Block({ block }: { block: string }) {
  if (block.startsWith("## ")) {
    const text = block.slice(3).trim();
    return <h2 id={headingId(text)}>{text}</h2>;
  }
  if (block.startsWith("> ")) {
    return (
      <p className="ar-note">
        <InlineText text={block.slice(2)} />
      </p>
    );
  }
  const lines = block.split("\n");
  if (lines.every((line) => line.startsWith("- "))) {
    return (
      <ul>
        {lines.map((line) => (
          <li key={line}>
            <InlineText text={line.slice(2)} />
          </li>
        ))}
      </ul>
    );
  }
  if (lines.every((line) => /^\d+\.\s/.test(line))) {
    return (
      <ol>
        {lines.map((line) => (
          <li key={line}>
            <InlineText text={line.replace(/^\d+\.\s/, "")} />
          </li>
        ))}
      </ol>
    );
  }
  return (
    <p>
      <InlineText text={block} />
    </p>
  );
}

export function ArticleBody({ body }: { body: readonly string[] }) {
  return (
    <div className="ar-prose">
      {body.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </div>
  );
}
