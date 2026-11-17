"use client";

import { motion, useReducedMotion } from "framer-motion";

export function HeroHeadline({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");

  if (reduce) {
    return (
      <h1 className="max-w-3xl font-display text-4xl font-semibold tracking-tight text-text sm:text-5xl md:text-6xl">
        {text}
      </h1>
    );
  }

  return (
    <h1 className="max-w-3xl font-display text-4xl font-semibold tracking-tight text-text sm:text-5xl md:text-6xl">
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          className="mr-[0.28em] inline-block"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.4,
            delay: 0.08 + i * 0.05,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {word}
        </motion.span>
      ))}
    </h1>
  );
}
