"use client";

import { useReducedMotion } from "framer-motion";

export function SlidingNumber({ value }: { value: number | string }) {
  const reduce = useReducedMotion();
  const text = String(value);
  if (reduce) return <span className="catalog-sliding">{text}</span>;

  return (
    <span className="catalog-sliding" aria-label={text}>
      {text.split("").map((char, index) =>
        /\d/.test(char) ? (
          <span key={index} className="catalog-sliding__col" aria-hidden>
            <span className="catalog-sliding__stack" style={{ transform: `translateY(calc(${char} * -1em))` }}>
              {Array.from({ length: 10 }, (_, digit) => (
                <span key={digit}>{digit}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={index} aria-hidden>
            {char}
          </span>
        ),
      )}
    </span>
  );
}
