"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      execute: (
        siteKey: string,
        options: { action: string },
      ) => Promise<string>;
    };
  }
}

async function getRecaptchaToken(siteKey: string | undefined) {
  if (!siteKey) return "";
  if (!window.grecaptcha) {
    throw new Error("reCAPTCHA failed to load. Refresh and try again.");
  }
  await new Promise<void>((resolve) => {
    window.grecaptcha!.ready(() => resolve());
  });
  return window.grecaptcha.execute(siteKey, { action: "admin_login" });
}

export function AdminLoginForm({
  callbackUrl,
  siteKey,
}: {
  callbackUrl: string;
  siteKey?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const recaptchaToken = await getRecaptchaToken(siteKey);
      const result = await signIn("credentials", {
        email: email.trim(),
        password,
        recaptchaToken,
        redirect: false,
        callbackUrl,
      });

      if (!result || result.error) {
        setError(
          "Invalid email or password, or access is not allowed for this account.",
        );
        return;
      }

      router.push(result.url || callbackUrl);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm text-text">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-md border border-border bg-surface px-3 py-2.5 text-sm text-text outline-none focus:border-accent"
          placeholder="you@heydayventures.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm text-text">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-md border border-border bg-surface px-3 py-2.5 text-sm text-text outline-none focus:border-accent"
          placeholder="••••••••"
        />
      </div>

      {error ? (
        <p
          className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-accent px-4 py-3 text-sm font-semibold text-bg transition-colors hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>

      <p className="text-xs text-text-muted">
        Protected by reCAPTCHA v3
        {siteKey ? "." : " (dev mode: keys not set)."}
      </p>
    </form>
  );
}
