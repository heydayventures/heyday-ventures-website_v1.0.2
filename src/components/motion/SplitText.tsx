import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import "./SplitText.css";

/**
 * Heading whose words blur and rise in one after another.
 *
 * Server component, CSS-only: the full text is in the server HTML, the
 * animation needs no hydration, and screen readers get the sentence once
 * (the per-word spans are hidden from them).
 */
export function SplitText({
  text,
  as: Tag = "h1",
  className,
  delay = 0,
  stagger = 0.07,
}: {
  text: string;
  as?: "h1" | "h2" | "p";
  className?: string;
  /** Seconds before the first word starts. */
  delay?: number;
  /** Seconds between words. */
  stagger?: number;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag className={cn("split-text", className)}>
      <span className="sr-only">{text}</span>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} aria-hidden>
          <span
            className="split-text__word"
            style={{ animationDelay: `${delay + index * stagger}s` } as CSSProperties}
          >
            {word}
          </span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
