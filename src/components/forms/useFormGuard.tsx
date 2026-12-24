"use client";

import { useCallback, useEffect, useRef } from "react";

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() || "";

type Grecaptcha = {
  ready: (callback: () => void) => void;
  execute: (siteKey: string, options: { action: string }) => Promise<string>;
};

function grecaptcha() {
  return (window as unknown as { grecaptcha?: Grecaptcha }).grecaptcha;
}

let recaptchaLoading: Promise<void> | null = null;

/** Load reCAPTCHA v3 once, only when a visitor starts using a form (not on every page view). */
function loadRecaptcha() {
  if (!RECAPTCHA_SITE_KEY) return Promise.resolve();
  if (grecaptcha()) return Promise.resolve();
  recaptchaLoading ??= new Promise<void>((resolve) => {
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(RECAPTCHA_SITE_KEY)}`;
    script.async = true;
    script.onload = () => resolve();
    // Blocked or offline: resolve anyway; the server's other checks still apply.
    script.onerror = () => resolve();
    document.head.appendChild(script);
  });
  return recaptchaLoading;
}

async function recaptchaToken(action: string) {
  if (!RECAPTCHA_SITE_KEY) return null;
  await loadRecaptcha();
  const api = grecaptcha();
  if (!api) return null;
  try {
    await new Promise<void>((resolve) => api.ready(resolve));
    return await api.execute(RECAPTCHA_SITE_KEY, { action });
  } catch {
    return null;
  }
}

/** Renew the form token after 90 minutes (lib/form-guard.ts accepts 2 hours). */
const TOKEN_RENEW_MS = 90 * 60 * 1000;

async function fetchToken() {
  try {
    const res = await fetch("/api/form-token", { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as { token?: string };
    return data.token ?? null;
  } catch {
    return null;
  }
}

/**
 * Bot protection for a public form (server side: lib/form-guard.ts).
 *
 * - `onInteract`: put on the form's onFocus; starts loading reCAPTCHA v3 the
 *   first time a visitor touches the form.
 * - `guardFields()`: spread into the request body; returns the signed form
 *   token and a fresh reCAPTCHA token for `action`.
 * - `notice`: the reCAPTCHA notice Google requires when its badge is hidden.
 * - `reset()`: call after a successful send.
 *
 * Pass `enabled = false` while the form is off screen (the quote drawer) so
 * nothing is fetched on every page view.
 */
export function useFormGuard(action: "contact" | "careers" | "quote", enabled = true) {
  const tokenRef = useRef<string | null>(null);
  const fetchedAtRef = useRef(0);

  const refresh = useCallback(async () => {
    tokenRef.current = await fetchToken();
    fetchedAtRef.current = Date.now();
    return tokenRef.current;
  }, []);

  /** The server accepts a token for 2 hours; renew well before that for tabs left open. */
  const freshToken = useCallback(async () => {
    const stale = Date.now() - fetchedAtRef.current > TOKEN_RENEW_MS;
    if (tokenRef.current && !stale) return tokenRef.current;
    return refresh();
  }, [refresh]);

  useEffect(() => {
    if (enabled && !tokenRef.current) void refresh();
  }, [enabled, refresh]);

  const onInteract = useCallback(() => {
    void loadRecaptcha();
  }, []);

  const guardFields = useCallback(async () => {
    const [formToken, recaptcha] = await Promise.all([
      freshToken(),
      recaptchaToken(action),
    ]);
    return { formToken, recaptchaToken: recaptcha };
  }, [action, freshToken]);

  const reset = useCallback(() => {
    void refresh();
  }, [refresh]);

  const notice = RECAPTCHA_SITE_KEY ? (
    <p className="form-recaptcha-note">
      Protected by reCAPTCHA. Google&rsquo;s{" "}
      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
        Privacy Policy
      </a>{" "}
      and{" "}
      <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
        Terms of Service
      </a>{" "}
      apply.
    </p>
  ) : null;

  return { guardFields, reset, onInteract, notice };
}
