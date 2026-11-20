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
    <form
      onSubmit={onSubmit}
      className="admin-login__form"
      noValidate
      data-invalid={error ? "true" : undefined}
    >
      <div className="admin-login__field">
        <label htmlFor="email" className="admin-login__label">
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
          className="admin-login__input"
          placeholder="you@heydayventures.com"
        />
      </div>

      <div className="admin-login__field">
        <label htmlFor="password" className="admin-login__label">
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
          className="admin-login__input"
          aria-invalid={error ? true : undefined}
          placeholder="••••••••"
        />
      </div>

      {error ? (
        <p className="admin-login__error" role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="admin-login__submit"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>

      <p className="admin-login__recaptcha">
        Protected by reCAPTCHA v3
        {siteKey ? "." : " (dev mode: keys not set)."}
      </p>
    </form>
  );
}
