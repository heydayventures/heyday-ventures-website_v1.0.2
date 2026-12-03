"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { CAREER_OPENINGS } from "@/lib/careers";
import { cn } from "@/lib/utils";

type FieldErrors = Partial<Record<"name" | "email" | "role" | "message", string>>;

export function CareersApply() {
  const [role, setRole] = useState("general");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    const onPick = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (typeof id === "string") setRole(id);
    };
    window.addEventListener("heyday-career-role", onPick);
    return () => window.removeEventListener("heyday-career-role", onPick);
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const name = String(form.get("name") ?? "");
    const email = String(form.get("email") ?? "");
    const organisation = String(form.get("organisation") ?? "").trim();
    const note = String(form.get("message") ?? "");
    const selected = String(form.get("role") ?? role);

    const next: FieldErrors = {};
    if (!name.trim()) next.name = "Name is required.";
    if (!email.trim()) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (!selected) next.role = "Choose a role.";
    if (!note.trim()) next.message = "A short note is required.";
    else if (note.trim().length < 12) {
      next.message = "Please share a bit more detail (12+ characters).";
    }
    setErrors(next);
    setServerError(null);
    setSubmitted(false);
    if (Object.keys(next).length > 0) return;

    const opening = CAREER_OPENINGS.find((item) => item.id === selected);
    const roleLabel = opening ? `${opening.index} ${opening.title}` : "General interest";
    const message = [`Role: ${roleLabel}`, organisation ? `Organisation: ${organisation}` : null, "", note.trim()]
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
          company: organisation || null,
          message,
          source: "/careers",
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setServerError(data?.error ?? "Unable to send your application right now.");
        return;
      }
      setSubmitted(true);
      setRole("general");
      formEl.reset();
    } catch {
      setServerError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form id="apply-form" onSubmit={onSubmit} noValidate className="careers-form">
      <Field id="career-name" label="Name" error={errors.name}>
        <input
          id="career-name"
          name="name"
          autoComplete="name"
          className={fieldClass(errors.name)}
          placeholder="Your name"
        />
      </Field>
      <Field id="career-email" label="Email" error={errors.email}>
        <input
          id="career-email"
          name="email"
          type="email"
          autoComplete="email"
          className={fieldClass(errors.email)}
          placeholder="you@email.com"
        />
      </Field>
      <Field id="career-role" label="Role" error={errors.role}>
        <select
          id="career-role"
          name="role"
          className={fieldClass(errors.role)}
          value={role}
          onChange={(event) => setRole(event.target.value)}
        >
          <option value="general">General interest</option>
          {CAREER_OPENINGS.map((opening) => (
            <option key={opening.id} value={opening.id}>
              {opening.index} · {opening.title}
            </option>
          ))}
        </select>
      </Field>
      <Field id="career-org" label="Current organisation">
        <input
          id="career-org"
          name="organisation"
          autoComplete="organization"
          className={fieldClass()}
          placeholder="Optional"
        />
      </Field>
      <Field id="career-message" label="Note" error={errors.message}>
        <textarea
          id="career-message"
          name="message"
          rows={5}
          className={fieldClass(errors.message)}
          placeholder="The work you want us to look at — a plant, a system, a dataset."
        />
      </Field>
      <button type="submit" className="careers-form__submit" disabled={pending}>
        {pending ? "Sending…" : "Submit application"}
      </button>
      {serverError ? (
        <p className="careers-form__alert" role="alert">
          {serverError}
        </p>
      ) : null}
      {submitted ? (
        <p className="careers-form__status" role="status">
          Application received. We will reply to the email you entered.
        </p>
      ) : null}
    </form>
  );
}

function fieldClass(error?: string) {
  return cn("careers-field", error && "careers-field--invalid");
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="careers-form__row">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <p className="careers-form__error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
