import Link from "next/link";
import BackgroundPaths from "@/components/kokonutui/background-paths";
import { Reveal } from "@/components/motion/Reveal";
import "./ComingSoon.css";

type ComingSoonPageProps = {
  /** Short label used in copy, e.g. "Products". */
  sectionLabel: string;
  /** Optional one-line pitch under the title. */
  description?: string;
};

/**
 * Coming Soon: kokonutui BackgroundPaths hero, message in the content band below.
 */
export function ComingSoonPage({
  sectionLabel,
  description,
}: ComingSoonPageProps) {
  const lead =
    description ??
    `The ${sectionLabel} section is almost ready. Check back soon for updates.`;

  return (
    <div className="coming-soon">
      <BackgroundPaths
        className="coming-soon__paths min-h-[min(52vh,28rem)] items-stretch justify-center bg-bg text-accent"
        count={36}
        spread={1.05}
        angle={-9}
        speed={0.7}
        interactive
      >
        {null}
      </BackgroundPaths>

      <section className="coming-soon__content" aria-labelledby="coming-soon-title">
        <div className="coming-soon__glow" aria-hidden />
        <div className="site-shell coming-soon__body">
          <Reveal>
            <p className="coming-soon__kicker type-kicker text-xs text-accent">
              Heyday Ventures · {sectionLabel}
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 id="coming-soon-title" className="coming-soon__title">
              <span className="coming-soon__title-line">Coming</span>
              <span className="coming-soon__title-line coming-soon__title-line--accent">
                Soon
              </span>
            </h1>
          </Reveal>

          <Reveal delay={0.14}>
            <span className="coming-soon__rule" aria-hidden />
          </Reveal>

          <Reveal delay={0.2}>
            <p className="coming-soon__lead">{lead}</p>
          </Reveal>

          <Reveal delay={0.26}>
            <div className="coming-soon__actions">
              <Link href="/contact" className="coming-soon__cta">
                Contact us
                <span aria-hidden>→</span>
              </Link>
              <Link href="/" className="coming-soon__ghost">
                Back to home
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
