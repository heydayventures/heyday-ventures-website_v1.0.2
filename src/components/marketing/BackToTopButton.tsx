"use client";

import { ArrowUp } from "lucide-react";

export function BackToTopButton() {
  function onClick() {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back to top"
      title="Back to top"
      className="footer-back-to-top"
    >
      <ArrowUp size={20} strokeWidth={2.25} aria-hidden />
    </button>
  );
}
