/**
 * Google Analytics 4. Set NEXT_PUBLIC_GA_MEASUREMENT_ID (e.g. G-ABC123XYZ)
 * in .env; without it nothing loads. The tag itself only loads after the
 * visitor accepts "Analytics" in the cookie banner
 * (components/consent/GoogleAnalytics.tsx).
 */
export const GA_MEASUREMENT_ID = (() => {
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  return id && /^G-[A-Z0-9]{4,20}$/.test(id) ? id : null;
})();

type GtagParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/**
 * Send a GA4 event, e.g. trackEvent("generate_lead", { form: "contact" }).
 * Does nothing when GA is not configured or the visitor has not consented
 * (gtag only exists after consent). Never pass names, emails or phone numbers.
 */
export function trackEvent(name: string, params: GtagParams = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}
