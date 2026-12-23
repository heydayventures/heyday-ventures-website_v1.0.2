"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  type ConsentChoice,
  type OptionalCategory,
  consentCookieString,
  makeChoice,
  parseConsent,
  readConsentCookie,
} from "@/lib/consent";

type ConsentContextValue = {
  /** null until the visitor decides (or while the cookie is being read). */
  choice: ConsentChoice | null;
  /** True once the cookie has been read on the client. */
  ready: boolean;
  /** True when the banner or the settings panel should be shown. */
  open: boolean;
  /** "banner" is the first layer; "settings" shows the per-category toggles. */
  view: "banner" | "settings";
  allows: (category: OptionalCategory) => boolean;
  acceptAll: () => void;
  rejectAll: () => void;
  save: (values: Record<OptionalCategory, boolean>) => void;
  openSettings: () => void;
  showSettings: () => void;
  close: () => void;
};

const ConsentContext = createContext<ConsentContextValue | null>(null);

/** Fired on window after every decision, for scripts outside React: `window.addEventListener("hv:consent", …)`. */
export const CONSENT_EVENT = "hv:consent";

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<ConsentChoice | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"banner" | "settings">("banner");

  const persist = useCallback((next: ConsentChoice) => {
    document.cookie = consentCookieString(next, window.location.protocol === "https:");
    setChoice(next);
    setOpen(false);
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: next }));
  }, []);

  useEffect(() => {
    const stored = parseConsent(readConsentCookie(document.cookie));
    if (stored) {
      setChoice(stored);
    } else if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) {
      // Global Privacy Control is an opt-out signal: record "reject all" and don't ask.
      persist(makeChoice({ analytics: false, marketing: false }, "gpc"));
    } else {
      setOpen(true);
    }
    setReady(true);
  }, [persist]);

  const value = useMemo<ConsentContextValue>(
    () => ({
      choice,
      ready,
      open,
      view,
      allows: (category) => Boolean(choice?.[category]),
      acceptAll: () => persist(makeChoice({ analytics: true, marketing: true }, "banner")),
      rejectAll: () => persist(makeChoice({ analytics: false, marketing: false }, "banner")),
      save: (values) => persist(makeChoice(values, "settings")),
      openSettings: () => {
        setView("settings");
        setOpen(true);
      },
      showSettings: () => setView("settings"),
      close: () => {
        // Before a first decision the bar stays: closing settings goes back to it.
        if (choice) setOpen(false);
        else setView("banner");
      },
    }),
    [choice, ready, open, view, persist],
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent() {
  const context = useContext(ConsentContext);
  if (!context) throw new Error("useConsent must be used inside <ConsentProvider>");
  return context;
}

/**
 * Renders its children (e.g. an analytics <Script>) only after the visitor
 * allowed that category. Nothing is loaded before the choice is made.
 */
export function ConsentGate({ category, children }: { category: OptionalCategory; children: ReactNode }) {
  const { allows } = useConsent();
  return allows(category) ? <>{children}</> : null;
}

/** "Cookie settings" link for the footer: reopens the preferences at any time. */
export function CookieSettingsButton({ className }: { className?: string }) {
  const { openSettings } = useConsent();
  return (
    <button type="button" className={className} onClick={openSettings}>
      Cookie settings
    </button>
  );
}
