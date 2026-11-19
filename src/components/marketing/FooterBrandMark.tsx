"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ParticleText from "@/components/ParticleText";

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/cookies", label: "Cookies" },
] as const;

type FooterBrandMarkProps = {
  year: number;
};

/**
 * Legal strip flush above the particle brand mark.
 * ParticleText mounts (and replays its gather) whenever this block enters view.
 */
export function FooterBrandMark({ year }: FooterBrandMarkProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [playKey, setPlayKey] = useState(0);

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
          </ul>
        </nav>
      </div>

      <div className="site-footer__particles-shell">
        {playKey > 0 ? (
          <ParticleText
            key={playKey}
            text="HEYDAY VENTURES"
            className="site-footer__particles font-display"
            color="rgba(255, 255, 255, 0.28)"
            highlightColor="#e11d48"
            highlightMode="motion"
            shape="circle"
            intro="gather"
            particleSize={2}
            density={3}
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
            fontSize="clamp(2.75rem, 14vw, 18rem)"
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
