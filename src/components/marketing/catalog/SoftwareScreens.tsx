"use client";

import Image from "next/image";
import { ScrollRow } from "@/components/ScrollRow";
import { useRef, useState } from "react";
import { AnimatedContent } from "@/components/motion/AnimatedContent";
import { softwareScreens, type SoftwareScreen } from "@/lib/software-screens";
import "./SoftwareScreens.css";

/**
 * Real product screens for a software page: alternating rows for desktop
 * screens, a three-up phone row for the mobile app. Any screen opens full size
 * in a native <dialog> (focus trap, Esc to close, top layer above everything).
 */
export function SoftwareScreens({ slug, productName }: { slug: string; productName: string }) {
  const screens = softwareScreens(slug);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<SoftwareScreen | null>(null);

  if (screens.length === 0) return null;
  const phone = screens.every((screen) => screen.device === "phone");
  const titleId = `${slug}-screens-title`;

  function open(screen: SoftwareScreen) {
    setActive(screen);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  return (
    <section className="swscreens" aria-labelledby={titleId}>
      <div className="site-shell">
        <AnimatedContent distance={24}>
          <header className="swscreens__head">
            <p className="swscreens__kicker">Real screens</p>
            <h2 id={titleId} className="swscreens__title">
              {phone ? "On the phone" : "Inside the console"}
            </h2>
            <p className="swscreens__lede">
              {phone
                ? `${productName} in the hands of the people on site. Tap a screen to see it full size.`
                : `${productName} as operators see it. Select a screen to see it full size.`}
            </p>
          </header>
        </AnimatedContent>

        {phone ? (
          <ScrollRow as="ol" className="swscreens__phones">
            {screens.map((screen, index) => (
              <li key={screen.src}>
                <AnimatedContent delay={index * 0.12} distance={36} duration={0.75}>
                  <ScreenFrame screen={screen} onOpen={open} />
                  <ScreenCopy screen={screen} compact />
                </AnimatedContent>
              </li>
            ))}
          </ScrollRow>
        ) : (
          <ol className="swscreens__rows">
            {screens.map((screen, index) => (
              <li
                key={screen.src}
                className={index % 2 === 1 ? "swscreens__row swscreens__row--flip" : "swscreens__row"}
              >
                <AnimatedContent
                  className="swscreens__media"
                  direction="horizontal"
                  reverse={index % 2 === 0}
                  distance={44}
                  scale={0.97}
                  duration={0.8}
                >
                  <ScreenFrame screen={screen} onOpen={open} />
                </AnimatedContent>
                <AnimatedContent className="swscreens__copy" delay={0.12} distance={24}>
                  <ScreenCopy screen={screen} />
                </AnimatedContent>
              </li>
            ))}
          </ol>
        )}
      </div>

      <dialog
        ref={dialogRef}
        className={
          active?.device === "phone" ? "swscreens__dialog swscreens__dialog--phone" : "swscreens__dialog"
        }
        aria-label={active ? `${active.label} — full size` : undefined}
        onClose={() => setActive(null)}
        onClick={(event) => {
          // Clicking the backdrop (the dialog box itself, not its content) closes it.
          if (event.target === event.currentTarget) close();
        }}
      >
        {active ? (
          <figure className="swscreens__full">
            <Image
              src={active.src}
              alt={active.alt}
              width={active.width}
              height={active.height}
              sizes="92vw"
            />
            <figcaption>
              <span>{active.label}</span>
              <button type="button" onClick={close} autoFocus>
                Close
              </button>
            </figcaption>
          </figure>
        ) : null}
      </dialog>
    </section>
  );
}

function ScreenFrame({
  screen,
  onOpen,
}: {
  screen: SoftwareScreen;
  onOpen: (screen: SoftwareScreen) => void;
}) {
  return (
    <button
      type="button"
      className={`swscreens__frame swscreens__frame--${screen.device}`}
      onClick={() => onOpen(screen)}
      aria-label={`Enlarge: ${screen.alt}`}
    >
      {screen.device === "desktop" ? (
        <span className="swscreens__chrome" aria-hidden>
          <i />
          <i />
          <i />
          <span>{screen.label}</span>
        </span>
      ) : null}
      <Image
        className="swscreens__img"
        src={screen.src}
        alt=""
        width={screen.width}
        height={screen.height}
        sizes={screen.device === "phone" ? "(min-width: 900px) 18rem, 70vw" : "(min-width: 900px) 55vw, 100vw"}
      />
      <span className="swscreens__zoom" aria-hidden>
        <svg viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4 4M11 8.5v5M8.5 11h5" />
        </svg>
        Enlarge
      </span>
    </button>
  );
}

function ScreenCopy({ screen, compact = false }: { screen: SoftwareScreen; compact?: boolean }) {
  return (
    <div className={compact ? "swscreens__text swscreens__text--compact" : "swscreens__text"}>
      <p className="swscreens__label">{screen.label}</p>
      <h3>{screen.title}</h3>
      <p className="swscreens__body">{screen.body}</p>
      <ul>
        {screen.bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
    </div>
  );
}
