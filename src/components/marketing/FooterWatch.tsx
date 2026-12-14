"use client";

import { useEffect } from "react";

/**
 * Marks <html data-footer-in-view> while the site footer is on screen, so
 * fixed bottom bars (the product pages' mobile action bar) can step aside
 * instead of covering the footer.
 */
export function FooterWatch() {
  useEffect(() => {
    const footer = document.querySelector(".site-footer");
    if (!footer || typeof IntersectionObserver === "undefined") return;
    const root = document.documentElement;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) root.setAttribute("data-footer-in-view", "");
      else root.removeAttribute("data-footer-in-view");
    });
    observer.observe(footer);
    return () => {
      observer.disconnect();
      root.removeAttribute("data-footer-in-view");
    };
  }, []);
  return null;
}
