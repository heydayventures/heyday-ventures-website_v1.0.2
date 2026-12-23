/**
 * Cookie consent (GDPR / ePrivacy, India's DPDP Act): the visitor's choice
 * for each optional category, kept in one first-party cookie.
 *
 * - "necessary" covers what the site needs to work or what the visitor asked
 *   for (this consent cookie, theme, quote list, admin sign-in). It is always
 *   on and needs no consent.
 * - "analytics" and "marketing" are off until the visitor turns them on.
 *   Analytics = Google Analytics 4 (components/consent/GoogleAnalytics.tsx).
 *   Marketing is unused. Wrap any future script (chat, video embeds, ads)
 *   in <ConsentGate category="…"> so it only loads after consent, and list
 *   it on /cookies too.
 *
 * Bump CONSENT_VERSION when the categories or the tools behind them change:
 * every visitor is asked again.
 */

export const CONSENT_COOKIE = "hv_consent";
export const CONSENT_VERSION = 2; // 2: Google Analytics 4 added (December 2026)
/** Six months, then the visitor is asked again. */
export const CONSENT_MAX_AGE_DAYS = 180;

export type OptionalCategory = "analytics" | "marketing";

export type ConsentChoice = {
  version: number;
  /** ISO time the choice was made (kept as the record of consent). */
  decidedAt: string;
  analytics: boolean;
  marketing: boolean;
  /** "banner" (buttons), "settings" (toggles) or "gpc" (browser privacy signal). */
  source: "banner" | "settings" | "gpc";
};

export const CONSENT_CATEGORIES: readonly {
  id: "necessary" | OptionalCategory;
  label: string;
  description: string;
  required: boolean;
}[] = [
  {
    id: "necessary",
    label: "Strictly necessary",
    description:
      "Keep the site working and remember what you asked for: this cookie choice, light or dark theme, your quote list and secure sign-in for our staff. Always on.",
    required: true,
  },
  {
    id: "analytics",
    label: "Analytics",
    description:
      "Google Analytics counts visits and shows which pages help, in aggregate, so we can improve the site. Off unless you allow it.",
    required: false,
  },
  {
    id: "marketing",
    label: "Marketing",
    description:
      "Measure campaigns and show relevant content on other sites. Not used today; off unless you allow it.",
    required: false,
  },
];

export function makeChoice(
  values: Record<OptionalCategory, boolean>,
  source: ConsentChoice["source"],
  now = new Date(),
): ConsentChoice {
  return {
    version: CONSENT_VERSION,
    decidedAt: now.toISOString(),
    analytics: values.analytics,
    marketing: values.marketing,
    source,
  };
}

/** Compact cookie value "version|decidedAt|analytics|marketing|source", URI-encoded, e.g. 1|2026-12-22T10:00:00.000Z|0|0|banner. */
export function serializeConsent(choice: ConsentChoice) {
  return encodeURIComponent(
    [choice.version, choice.decidedAt, choice.analytics ? 1 : 0, choice.marketing ? 1 : 0, choice.source].join("|"),
  );
}

/** The stored choice, or null when there is none, it is malformed, outdated or expired. */
export function parseConsent(raw: string | undefined | null, now = new Date()): ConsentChoice | null {
  if (!raw) return null;
  let parts: string[];
  try {
    parts = decodeURIComponent(raw).split("|");
  } catch {
    return null;
  }
  if (parts.length !== 5) return null;
  const [version, decidedAt, analytics, marketing, source] = parts;
  if (Number(version) !== CONSENT_VERSION) return null;
  const decided = new Date(decidedAt);
  if (Number.isNaN(decided.getTime())) return null;
  if (now.getTime() - decided.getTime() > CONSENT_MAX_AGE_DAYS * 86_400_000) return null;
  if (!["0", "1"].includes(analytics) || !["0", "1"].includes(marketing)) return null;
  if (source !== "banner" && source !== "settings" && source !== "gpc") return null;
  return { version: CONSENT_VERSION, decidedAt, analytics: analytics === "1", marketing: marketing === "1", source };
}

/** Value for document.cookie: first-party, whole site, Lax, Secure on HTTPS. */
export function consentCookieString(choice: ConsentChoice, secure: boolean) {
  return [
    `${CONSENT_COOKIE}=${serializeConsent(choice)}`,
    "Path=/",
    `Max-Age=${CONSENT_MAX_AGE_DAYS * 86_400}`,
    "SameSite=Lax",
    ...(secure ? ["Secure"] : []),
  ].join("; ");
}

/** Read the consent cookie from a Cookie header or document.cookie string. */
export function readConsentCookie(cookieHeader: string) {
  const match = cookieHeader.split(/;\s*/).find((part) => part.startsWith(`${CONSENT_COOKIE}=`));
  return match ? match.slice(CONSENT_COOKIE.length + 1) : null;
}
