"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { CookieSettingsButton } from "@/components/consent/ConsentProvider";

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/cookies", label: "Cookies" },
] as const;

/** Settled glyph color — matches reference (white particle mesh). */
const PARTICLE_BASE = "#F3F7FB";
/** Motion / gather heat — brand crimson highlights (e.g. residual glow on letters). */
const FALLBACK_ACCENT = "#e11d48";

/** Loaded only when the footer scrolls into view: keeps it out of the page's startup JavaScript. */
const ParticleText = dynamic(() => import("@/components/ParticleText"), {
  ssr: false,
  loading: () => <div className="site-footer__particles" aria-hidden />,
});

type FooterBrandMarkProps = {
  year: number;
};

function readAccent() {
  if (typeof window === "undefined") return FALLBACK_ACCENT;
  return (
    getComputedStyle(document.documentElement)
      .getPropertyValue("--palette-accent")
      .trim() || FALLBACK_ACCENT
  );
}

/**
 * Legal strip flush above the particle brand mark.
 * ParticleText mounts (and replays its gather) whenever this block enters view.
 *
 * Color model (matches reference screenshots):
 * - Settled: white particles
 * - Gather / pointer / burst: crimson heat highlights
 */
export function FooterBrandMark({ year }: FooterBrandMarkProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [playKey, setPlayKey] = useState(0);
  const [accent, setAccent] = useState(FALLBACK_ACCENT);

  useEffect(() => {
    const sync = () => setAccent(readAccent());
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let inView = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!inView) {
            inView = true;
            setPlayKey((k) => k + 1);
          }
          return;
        }
        inView = false;
        // Drop the canvas while off-screen so the next visit replays from scatter.
        setPlayKey(0);
      },
      { threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={rootRef} className="site-footer__mark">
      <div className="site-footer__legal">
        <p className="site-footer__copy">
          © {year} Heyday Ventures. All rights reserved.
        </p>
        <nav aria-label="Legal">
          <ul className="site-footer__legal-links">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
            <li>
              <CookieSettingsButton className="site-footer__legal-button" />
            </li>
          </ul>
        </nav>
      </div>

      <div className="site-footer__particles-shell">
        {playKey > 0 ? (
          <ParticleText
            key={`${playKey}-${accent}`}
            text="HEYDAY VENTURES"
            className="site-footer__particles font-display"
            color={PARTICLE_BASE}
            highlightColor={accent}
            highlightMode="motion"
            shape="circle"
            intro="gather"
            particleSize={2.15}
            density={2.75}
            glow
            fitWidth
            scatter={220}
            gatherDuration={1700}
            stagger={480}
            pointerRepel={52}
            repelRadius={130}
            idleDrift={0.35}
            clickBurst
            burstStrength={0.85}
            trigger="mount"
            fontSize="clamp(2.5rem, 12.5vw, 16rem)"
            fontWeight={700}
            fontFamily="inherit"
          />
        ) : (
          <div className="site-footer__particles" aria-hidden />
        )}
      </div>
    </div>
  );
}
