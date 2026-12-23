"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Cookie, X } from "lucide-react";
import { useConsent } from "@/components/consent/ConsentProvider";
import { CONSENT_CATEGORIES, type OptionalCategory } from "@/lib/consent";
import "./CookieBanner.css";

/**
 * Cookie consent UI.
 *
 * - First visit: a flat bar fixed to the bottom of the screen with Settings,
 *   Reject and Accept. It stays until the visitor accepts or rejects (there is
 *   no close button), and nothing optional loads while it is open.
 * - Settings: a dialog with one switch per optional category, all off by
 *   default. Reopened later from "Cookie settings" in the footer.
 */
export function CookieBanner() {
  const consent = useConsent();
  if (!consent.ready || !consent.open) return null;
  return consent.view === "settings" ? <SettingsDialog /> : <ConsentBar />;
}

function ConsentBar() {
  const { acceptAll, rejectAll, showSettings } = useConsent();
  const barRef = useRef<HTMLDivElement>(null);
  const textId = useId();

  // Lift the floating docks (quote list, announcements) above the bar while it is shown.
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const root = document.documentElement;
    const sync = () => root.style.setProperty("--cc-bar-h", `${bar.offsetHeight}px`);
    sync();
    root.dataset.cookieBar = "open";
    const observer = new ResizeObserver(sync);
    observer.observe(bar);
    return () => {
      observer.disconnect();
      delete root.dataset.cookieBar;
      root.style.removeProperty("--cc-bar-h");
    };
  }, []);

  return (
    <div ref={barRef} className="cc-bar" role="region" aria-label="Cookie consent" aria-describedby={textId}>
      <div className="cc-bar__inner">
        <p id={textId} className="cc-bar__text">
          <Cookie size={22} className="cc-bar__icon" aria-hidden />
          <span>
            We use essential cookies to run the site, and analytics and marketing cookies only if you accept.{" "}
            <Link href="/privacy">Privacy Policy</Link>
          </span>
        </p>
        <div className="cc-bar__actions">
          <button type="button" className="cc-link" onClick={showSettings}>
            Settings
          </button>
          <button type="button" className="cc-btn cc-btn--outline" onClick={rejectAll}>
            Reject
          </button>
          <button type="button" className="cc-btn cc-btn--solid" onClick={acceptAll}>
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingsDialog() {
  const { choice, acceptAll, rejectAll, save, close } = useConsent();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<Record<OptionalCategory, boolean>>(() => ({
    analytics: Boolean(choice?.analytics),
    marketing: Boolean(choice?.marketing),
  }));

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  return (
    <div className="cc-overlay">
      <div
        ref={dialogRef}
        className="cc-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="cc-dialog__head">
          <h2 id={titleId} className="cc-dialog__title">
            Cookie settings
          </h2>
          <button type="button" className="cc-dialog__close" onClick={close} aria-label="Close cookie settings">
            <X size={18} aria-hidden />
          </button>
        </div>
        <p className="cc-dialog__lead">
          Choose which cookies we may use. You can change this any time from &ldquo;Cookie settings&rdquo; in the
          footer. See our <Link href="/cookies">cookie policy</Link>.
        </p>

        <ul className="cc-list">
          {CONSENT_CATEGORIES.map((category) => {
            const checked = category.required ? true : values[category.id as OptionalCategory];
            const inputId = `${titleId}-${category.id}`;
            return (
              <li key={category.id} className="cc-item">
                <div>
                  <label htmlFor={inputId} className="cc-item__label">
                    {category.label}
                  </label>
                  <p className="cc-item__text">{category.description}</p>
                </div>
                <input
                  id={inputId}
                  type="checkbox"
                  role="switch"
                  className="cc-switch"
                  checked={checked}
                  disabled={category.required}
                  aria-checked={checked}
                  onChange={(event) => setValues((current) => ({ ...current, [category.id]: event.target.checked }))}
                />
              </li>
            );
          })}
        </ul>

        <div className="cc-dialog__actions">
          <button type="button" className="cc-link" onClick={() => save(values)}>
            Save choices
          </button>
          <button type="button" className="cc-btn cc-btn--outline" onClick={rejectAll}>
            Reject all
          </button>
          <button type="button" className="cc-btn cc-btn--solid" onClick={acceptAll}>
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
}
