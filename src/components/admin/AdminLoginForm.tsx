"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";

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

const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

async function getRecaptchaToken(siteKey: string | undefined) {
  if (!siteKey) return "";
  if (!window.grecaptcha) {
    throw new Error("The security check didn't load. Reload the page and try again.");
  }
  await new Promise<void>((resolve) => {
    window.grecaptcha!.ready(() => resolve());
  });
  return window.grecaptcha.execute(siteKey, { action: "admin_login" });
}

type FieldErrors = { email?: string; password?: string };

function validate(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!email.trim()) errors.email = "Enter your email.";
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = "Enter a valid email address.";
  if (!password) errors.password = "Enter your password.";
  return errors;
}

export function AdminLoginForm({
  callbackUrl,
  siteKey,
  initialError = null,
}: {
  callbackUrl: string;
  siteKey?: string;
  initialError?: string | null;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(initialError);
  const [pending, setPending] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  function onPasswordKey(event: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState?.("CapsLock") ?? false);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errors = validate(email, password);
    setFieldErrors(errors);
    if (errors.email || errors.password) {
      (errors.email ? emailRef : passwordRef).current?.focus();
      return;
    }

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
        // One message for every refusal, so the page never confirms which accounts exist.
        setError("That email and password didn't match an admin account. Wait a moment if you've tried several times.");
        setPassword("");
        passwordRef.current?.focus();
        return;
      }

      router.push(result.url || callbackUrl);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="admin-login__form" noValidate aria-busy={pending}>
      {error ? (
        <p className="admin-login__error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="admin-login__field">
        <label htmlFor="email" className="admin-login__label">
          Email
        </label>
        <div className="admin-login__control">
          <Mail className="admin-login__icon" aria-hidden />
          <input
            ref={emailRef}
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={254}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((c) => ({ ...c, email: undefined }));
            }}
            className="admin-login__input"
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
            placeholder="name@company.com"
          />
        </div>
        {fieldErrors.email ? (
          <span id="email-error" className="admin-login__field-error">
            {fieldErrors.email}
          </span>
        ) : null}
      </div>

      <div className="admin-login__field">
        <label htmlFor="password" className="admin-login__label">
          Password
        </label>
        <div className="admin-login__control">
          <Lock className="admin-login__icon" aria-hidden />
          <input
            ref={passwordRef}
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            maxLength={256}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((c) => ({ ...c, password: undefined }));
            }}
            onKeyDown={onPasswordKey}
            onKeyUp={onPasswordKey}
            onBlur={() => setCapsLock(false)}
            className="admin-login__input admin-login__input--password"
            aria-invalid={fieldErrors.password ? true : undefined}
            aria-describedby={
              [fieldErrors.password ? "password-error" : null, capsLock ? "caps-note" : null]
                .filter(Boolean)
                .join(" ") || undefined
            }
          />
          <button
            type="button"
            className="admin-login__reveal"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          </button>
        </div>
        {fieldErrors.password ? (
          <span id="password-error" className="admin-login__field-error">
            {fieldErrors.password}
          </span>
        ) : null}
        {capsLock ? (
          <span id="caps-note" className="admin-login__caps">
            Caps Lock is on.
          </span>
        ) : null}
      </div>

      <button type="submit" disabled={pending} className="admin-login__submit">
        {pending ? (
          <>
            <span className="admin-login__spinner" aria-hidden />
            Signing in…
          </>
        ) : (
          "Sign in"
        )}
      </button>

      {/* The reCAPTCHA badge is hidden site-wide, so Google's terms require this notice. */}
      <p className="admin-login__recaptcha">
        {siteKey ? (
          <>
            Protected by reCAPTCHA. Google&apos;s{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </a>{" "}
            and{" "}
            <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
              Terms
            </a>{" "}
            apply.
          </>
        ) : (
          "reCAPTCHA keys are not set (development)."
        )}
      </p>
    </form>
  );
}
