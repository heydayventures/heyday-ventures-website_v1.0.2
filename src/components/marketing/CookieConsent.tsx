"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cookie } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  COOKIE_CONSENT_EVENT,
  COOKIE_SETTINGS_EVENT,
  openCookieSettings,
  readCookieConsent,
  writeCookieConsent,
  type CookieConsent,
} from "@/lib/cookie-consent";

type Prefs = Pick<CookieConsent, "functional" | "analytics">;

function CookieToggle({
  label,
  description,
  checked,
  locked,
  onGlass,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  locked?: boolean;
  onGlass: boolean;
  onChange?: (next: boolean) => void;
}) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 rounded-2xl px-4 py-3",
        onGlass ? "bg-white/[0.06]" : "neu-sm",
      )}
    >
      <div className="min-w-0">
        <p
          className={cn(
            "text-sm font-semibold",
            onGlass ? "text-white" : "text-text",
          )}
        >
          {label}
        </p>
        <p
          className={cn(
            "mt-0.5 text-xs leading-relaxed",
            onGlass ? "text-white/60" : "text-text-muted",
          )}
        >
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={locked}
        onClick={() => onChange?.(!checked)}
        className={cn(
          "relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors duration-200",
          locked && "cursor-not-allowed opacity-80",
          checked ? "bg-accent" : onGlass ? "bg-white/15" : "neu-inset bg-surface",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-6 rounded-full bg-white shadow-sm transition-transform duration-200",
            checked ? "translate-x-5" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}

export function CookieConsentBanner() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [onGlass, setOnGlass] = useState(pathname === "/");
  const [prefs, setPrefs] = useState<Prefs>({
    functional: true,
    analytics: false,
  });

  useEffect(() => {
    const stored = readCookieConsent();
    setHydrated(true);
    if (stored) {
      setPrefs({
        functional: stored.functional,
        analytics: stored.analytics,
      });
      setOpen(false);
    } else {
      setOpen(true);
    }
  }, []);

  useEffect(() => {
    const onSettings = () => {
      const stored = readCookieConsent();
      if (stored) {
        setPrefs({
          functional: stored.functional,
          analytics: stored.analytics,
        });
      }
      setCustomize(true);
      setOpen(true);
    };
    window.addEventListener(COOKIE_SETTINGS_EVENT, onSettings);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, onSettings);
  }, []);

  useEffect(() => {
    const measure = () => {
      const overHero =
        pathname === "/" && window.scrollY <= window.innerHeight - 88;
      const footer = document.querySelector("footer");
      const overFooter = footer
        ? footer.getBoundingClientRect().top < window.innerHeight - 24
        : false;
      setOnGlass(overHero || overFooter);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [pathname]);

  function save(next: Prefs) {
    writeCookieConsent(next);
    setPrefs(next);
    setCustomize(false);
    setOpen(false);
  }

  if (!hydrated) return null;

  const chrome = onGlass
    ? "neu-bar-dark text-white"
    : "neu-bar text-text";

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-consent-title"
          initial={reduce ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-x-0 bottom-0 z-[90] px-[clamp(0.75rem,2vw,1.5rem)] pb-[clamp(0.75rem,2vw,1.25rem)]"
        >
          <div
            className={cn(
              "pointer-events-auto mx-auto w-full max-w-[min(100%,90rem)] overflow-hidden rounded-[1.75rem] transition-[background-color,box-shadow,border-color,color] duration-500",
              chrome,
            )}
          >
            <div
              aria-hidden
              className="h-1 w-full bg-gradient-to-r from-accent via-[#e23a52] to-accent"
            />
            <div className="px-[clamp(1rem,2.5vw,1.75rem)] py-5 sm:py-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
                <div className="flex min-w-0 items-start gap-3.5">
                  <span
                    className={cn(
                      "mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-full text-accent",
                      onGlass ? "bg-white/10" : "bg-accent/12",
                    )}
                  >
                    <Cookie size={18} strokeWidth={2.1} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                      Cookie notice
                    </p>
                    <h2
                      id="cookie-consent-title"
                      className={cn(
                        "mt-1 font-display text-lg font-semibold leading-snug",
                        onGlass ? "text-white" : "text-text",
                      )}
                    >
                      We use cookies to run this site
                    </h2>
                    <p
                      className={cn(
                        "mt-2 max-w-2xl text-sm leading-relaxed",
                        onGlass ? "text-white/70" : "text-text-muted",
                      )}
                    >
                      Essential cookies keep the site secure and remember your
                      theme. With your permission we also store functional
                      choices and, separately, anonymous analytics to improve
                      the experience. You can change this at any time.
                    </p>
                    <p
                      className={cn(
                        "mt-2 text-xs",
                        onGlass ? "text-white/50" : "text-text-muted",
                      )}
                    >
                      <Link
                        href="/cookies"
                        className="font-medium text-accent hover:brightness-110"
                      >
                        Cookie Policy
                      </Link>
                      <span className="mx-1.5 opacity-50">·</span>
                      <Link
                        href="/privacy"
                        className="font-medium text-accent hover:brightness-110"
                      >
                        Privacy Policy
                      </Link>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center lg:justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      save({ functional: false, analytics: false })
                    }
                    className={cn(
                      "neu-pressable inline-flex h-11 items-center justify-center rounded-full px-4 text-sm font-semibold",
                      onGlass
                        ? "neu-raised-dark text-white hover:text-white"
                        : "neu-sm text-text hover:text-accent",
                    )}
                  >
                    Reject non-essential
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomize((v) => !v)}
                    aria-expanded={customize}
                    className={cn(
                      "neu-pressable inline-flex h-11 items-center justify-center rounded-full px-4 text-sm font-semibold",
                      onGlass
                        ? "neu-raised-dark text-white hover:text-white"
                        : "neu-sm text-text hover:text-accent",
                    )}
                  >
                    {customize ? "Hide options" : "Customize"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      save({ functional: true, analytics: true })
                    }
                    className="neu-pressable inline-flex h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(200,16,46,0.32)] hover:bg-[#b00e28]"
                  >
                    Accept all
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {customize ? (
                  <motion.div
                    initial={reduce ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduce ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mt-5 grid gap-2 border-t border-hairline pt-5 sm:grid-cols-3">
                      <CookieToggle
                        label="Essential"
                        description="Security, load balancing, and theme preference. Always on."
                        checked
                        locked
                        onGlass={onGlass}
                      />
                      <CookieToggle
                        label="Functional"
                        description="Remember choices such as a dismissed announcement."
                        checked={prefs.functional}
                        onGlass={onGlass}
                        onChange={(functional) =>
                          setPrefs((p) => ({ ...p, functional }))
                        }
                      />
                      <CookieToggle
                        label="Analytics"
                        description="Anonymous usage to help us improve pages and content."
                        checked={prefs.analytics}
                        onGlass={onGlass}
                        onChange={(analytics) =>
                          setPrefs((p) => ({ ...p, analytics }))
                        }
                      />
                    </div>
                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={() => save(prefs)}
                        className="neu-pressable inline-flex h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-white hover:bg-[#b00e28]"
                      >
                        Save preferences
                      </button>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function CookieSettingsButton({
  className,
}: {
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => openCookieSettings()}
      className={className}
    >
      Cookie settings
    </button>
  );
}

export function useCookieConsentReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setReady(Boolean(readCookieConsent()));
    sync();
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
  }, []);

  return ready;
}
