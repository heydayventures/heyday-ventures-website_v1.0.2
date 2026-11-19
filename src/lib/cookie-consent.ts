export type CookieConsent = {
  essential: true;
  functional: boolean;
  analytics: boolean;
  updatedAt: string;
};

export const COOKIE_CONSENT_KEY = "heyday-cookie-consent";
export const COOKIE_CONSENT_EVENT = "heyday:cookie-consent";
export const COOKIE_SETTINGS_EVENT = "heyday:cookie-settings";

type ConsentPrefs = Pick<CookieConsent, "functional" | "analytics">;

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function readCookieConsent(): CookieConsent | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsent>;
    if (
      typeof parsed?.functional !== "boolean" ||
      typeof parsed?.analytics !== "boolean"
    ) {
      return null;
    }
    return {
      essential: true,
      functional: parsed.functional,
      analytics: parsed.analytics,
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function writeCookieConsent(prefs: ConsentPrefs): CookieConsent {
  const next: CookieConsent = {
    essential: true,
    functional: prefs.functional,
    analytics: prefs.analytics,
    updatedAt: new Date().toISOString(),
  };

  if (canUseStorage()) {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota / private-mode failures; UI still closes.
    }
    window.dispatchEvent(
      new CustomEvent(COOKIE_CONSENT_EVENT, { detail: next }),
    );
  }

  return next;
}

export function openCookieSettings() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(COOKIE_SETTINGS_EVENT));
}
