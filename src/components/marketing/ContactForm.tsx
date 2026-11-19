"use client";

import { useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";

type FieldErrors = Partial<
  Record<"name" | "email" | "company" | "message", string>
>;

function validate(values: {
  name: string;
  email: string;
  company: string;
  message: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.name.trim()) errors.name = "Name is required.";
  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!values.message.trim()) {
    errors.message = "Message is required.";
  } else if (values.message.trim().length < 12) {
    errors.message = "Please share a bit more detail (12+ characters).";
  }
  return errors;
}

export function ContactForm() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const values = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      company: String(form.get("company") ?? ""),
      message: String(form.get("message") ?? ""),
    };
    const next = validate(values);
    setErrors(next);
    setServerError(null);
    setSubmitted(false);
    if (Object.keys(next).length > 0) return;

    setPending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, source: "/contact" }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        setServerError(data?.error ?? "Unable to send message right now.");
        return;
      }
      setSubmitted(true);
      formEl.reset();
    } catch {
      setServerError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="space-y-4 rounded-lg border border-hairline bg-surface p-6 shadow-[var(--shadow-rail-card)]"
    >
      <Field
        id="name"
        label="Name"
        error={errors.name}
        input={
          <input
            id="name"
            name="name"
            autoComplete="name"
            className={fieldClass(errors.name)}
            placeholder="Your name"
          />
        }
      />
      <Field
        id="email"
        label="Email"
        error={errors.email}
        input={
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            className={fieldClass(errors.email)}
            placeholder="you@company.com"
          />
        }
      />
      <Field
        id="company"
        label="Company"
        error={errors.company}
        input={
          <input
            id="company"
            name="company"
            autoComplete="organization"
            className={fieldClass(errors.company)}
            placeholder="Optional"
          />
        }
      />
      <Field
        id="message"
        label="Message"
        error={errors.message}
        input={
          <textarea
            id="message"
            name="message"
            rows={5}
            className={fieldClass(errors.message)}
            placeholder="Site type, monitoring needs, timeline…"
          />
        }
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-bg transition-colors hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send message"}
      </button>
      {serverError ? (
        <p className="text-sm text-red-300" role="alert">
          {serverError}
        </p>
      ) : null}
      {submitted ? (
        <p className="text-sm text-accent" role="status">
          Message received. Our team will follow up shortly.
        </p>
      ) : null}
    </form>
  );
}

function fieldClass(error?: string) {
  return cn(
    "w-full rounded-md border bg-bg px-3 py-2 text-sm text-text outline-none focus:border-accent",
    error ? "border-red-400/70" : "border-border",
  );
}

function Field({
  id,
  label,
  error,
  input,
}: {
  id: string;
  label: string;
  error?: string;
  input: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-text">
        {label}
      </label>
      {input}
      {error ? (
        <p className="mt-1.5 text-xs text-red-300" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
