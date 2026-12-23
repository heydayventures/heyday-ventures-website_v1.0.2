"use client";

import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { CAREER_OPENINGS } from "@/lib/careers";
import { useFormGuard } from "@/components/forms/useFormGuard";
import { trackEvent } from "@/lib/analytics";

type Field = "name" | "email" | "role" | "link" | "message";
type FieldErrors = Partial<Record<Field, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validLink(value: string) {
  if (!value) return true;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.hostname.includes(".");
  } catch {
    return false;
  }
}

export function CareersApply() {
  const formId = useId();
  const [role, setRole] = useState("general");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    const onPick = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (typeof id === "string") {
        setRole(id);
        setSubmitted(false);
      }
    };
    window.addEventListener("heyday-career-role", onPick);
    return () => window.removeEventListener("heyday-career-role", onPick);
  }, []);

  const guard = useFormGuard("careers");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const organisation = String(form.get("organisation") ?? "").trim();
    const link = String(form.get("link") ?? "").trim();
    const note = String(form.get("message") ?? "").trim();
    const website = String(form.get("website") ?? "");

    const next: FieldErrors = {};
    if (!name) next.name = "Enter your name.";
    if (!email) next.email = "Enter your email.";
    else if (!EMAIL.test(email)) next.email = "Enter a valid email, like name@example.com.";
    if (!role) next.role = "Choose a role.";
    if (!validLink(link)) next.link = "Enter a full link, like linkedin.com/in/your-name.";
    if (!note) next.message = "Tell us a little about your work.";
    else if (note.length < 12) next.message = "Add a few more words (12 characters or more).";
    setErrors(next);
    setServerError(null);
    const first = (Object.keys(next) as Field[])[0];
    if (first) {
      formEl.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    const opening = CAREER_OPENINGS.find((item) => item.id === role);
    const roleLabel = opening ? `${opening.index} ${opening.title}` : "General interest";
    const message = [
      `Role: ${roleLabel}`,
      link ? `Profile: ${link}` : null,
      organisation ? `Current organisation: ${organisation}` : null,
      "",
      note,
    ]
      .filter((line) => line !== null)
      .join("\n");

    setPending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: phone || null,
          company: organisation || null,
          message,
          source: "/careers",
          website,
          ...(await guard.guardFields()),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setServerError(
          res.status === 429
            ? "Too many attempts. Please wait a minute and try again."
            : (data?.error ?? "We could not send your application. Please try again."),
        );
        return;
      }
      setSubmitted(true);
      trackEvent("generate_lead", { form: "careers" });
      setRole("general");
      formEl.reset();
      guard.reset();
    } catch {
      setServerError("No connection. Check your network and try again.");
    } finally {
      setPending(false);
    }
  }

  if (submitted) {
    return (
      <div className="co-success" role="status">
        <span className="co-success__icon" aria-hidden>
          <CheckCircle2 size={26} />
        </span>
        <h3>Application received</h3>
        <p>Thank you. Our hiring team reads every profile and will reply to the email you gave us.</p>
        <button type="button" className="co-btn" onClick={() => setSubmitted(false)}>
          Send another application
        </button>
      </div>
    );
  }

  const field = (id: Field) => ({
    id: `${formId}-${id}`,
    name: id,
    "aria-invalid": errors[id] ? (true as const) : undefined,
    "aria-describedby": errors[id] ? `${formId}-${id}-error` : undefined,
    className: "co-input",
  });

  return (
    <form onSubmit={onSubmit} onFocus={guard.onInteract} noValidate className="co-form" aria-label="Job application">
      <div className="co-form__row co-form__row--2">
        <FormField id={`${formId}-name`} label="Full name" error={errors.name}>
          <input {...field("name")} autoComplete="name" placeholder="Your name" />
        </FormField>
        <FormField id={`${formId}-email`} label="Email" error={errors.email}>
          <input {...field("email")} type="email" autoComplete="email" inputMode="email" placeholder="you@email.com" />
        </FormField>
      </div>
      <div className="co-form__row co-form__row--2">
        <FormField id={`${formId}-role`} label="Role" error={errors.role}>
          <select {...field("role")} value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="general">General interest</option>
            {CAREER_OPENINGS.map((opening) => (
              <option key={opening.id} value={opening.id}>
                {opening.index} · {opening.title}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id={`${formId}-phone`} label="Phone" optional>
          <input
            id={`${formId}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            className="co-input"
            placeholder="+91"
            maxLength={32}
          />
        </FormField>
      </div>
      <div className="co-form__row co-form__row--2">
        <FormField id={`${formId}-link`} label="Profile or portfolio link" optional error={errors.link}>
          <input {...field("link")} type="url" inputMode="url" placeholder="linkedin.com/in/your-name" />
        </FormField>
        <FormField id={`${formId}-organisation`} label="Current organisation" optional>
          <input
            id={`${formId}-organisation`}
            name="organisation"
            autoComplete="organization"
            className="co-input"
            placeholder="Where you work now"
          />
        </FormField>
      </div>
      <FormField id={`${formId}-message`} label="About your work" error={errors.message}>
        <textarea
          {...field("message")}
          rows={5}
          maxLength={4000}
          placeholder="A plant, a system, a board or a dataset you know well, and what you did on it."
        />
      </FormField>
      <div className="co-trap" aria-hidden>
        <label htmlFor={`${formId}-website`}>Leave this empty</label>
        <input id={`${formId}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {guard.notice}
      {serverError ? (
        <p className="co-alert" role="alert">
          {serverError}
        </p>
      ) : null}
      <div className="co-form__foot">
        <p className="co-form__legal">
          We use these details only to assess your application. See our <Link href="/privacy">privacy policy</Link>.
        </p>
        <button type="submit" className="co-btn co-btn--primary" disabled={pending}>
          {pending ? "Sending…" : "Submit application"}
        </button>
      </div>
    </form>
  );
}

function FormField({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="co-field">
      <label htmlFor={id}>
        {label}
        {optional ? <span className="co-optional">(optional)</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="co-field__error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
