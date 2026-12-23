"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { CONTACT_TOPICS, type ContactTopic } from "@/lib/contact-topics";
import { useFormGuard } from "@/components/forms/useFormGuard";
import { trackEvent } from "@/lib/analytics";

type Field = "name" | "email" | "phone" | "message";
type FieldErrors = Partial<Record<Field, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[+()\d\s-]{6,32}$/;

export function ContactForm({
  initialMessage = "",
  initialTopic = "quote",
}: {
  initialMessage?: string;
  initialTopic?: ContactTopic;
} = {}) {
  const formId = useId();
  const [topic, setTopic] = useState<ContactTopic>(initialTopic);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const guard = useFormGuard("contact");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const values = {
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      company: String(form.get("company") ?? "").trim(),
      message: String(form.get("message") ?? "").trim(),
      website: String(form.get("website") ?? ""),
    };

    const next: FieldErrors = {};
    if (!values.name) next.name = "Enter your name.";
    if (!values.email) next.email = "Enter your email.";
    else if (!EMAIL.test(values.email)) next.email = "Enter a valid email, like name@company.com.";
    if (values.phone && !PHONE.test(values.phone)) next.phone = "Use digits, spaces, + ( ) or -.";
    if (!values.message) next.message = "Tell us what you need.";
    else if (values.message.length < 12) next.message = "Add a few more words (12 characters or more).";
    setErrors(next);
    setServerError(null);
    const first = (Object.keys(next) as Field[])[0];
    if (first) {
      formEl.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setPending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: values.phone || null,
          company: values.company || null,
          message: values.message,
          topic,
          source: "/contact",
          website: values.website,
          ...(await guard.guardFields()),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setServerError(
          res.status === 429
            ? "Too many messages in a short time. Please wait a minute and try again."
            : (data?.error ?? "We could not send your message. Please try again, or call us."),
        );
        return;
      }
      setSubmitted(values.name.split(" ")[0] ?? "");
      trackEvent("generate_lead", { form: "contact", topic });
      formEl.reset();
      guard.reset();
    } catch {
      setServerError("No connection. Check your network and try again.");
    } finally {
      setPending(false);
    }
  }

  if (submitted !== null) {
    return (
      <div className="co-success" role="status">
        <span className="co-success__icon" aria-hidden>
          <CheckCircle2 size={26} />
        </span>
        <h3>Thanks{submitted ? `, ${submitted}` : ""}. Your message is with us.</h3>
        <p>
          A specialist will reply to the email you gave us. If it is urgent, call our toll-free line and mention your
          name.
        </p>
        <div className="co-actions">
          <Link href="/products" className="co-btn">
            Browse products <ArrowRight size={16} aria-hidden />
          </Link>
          <button type="button" className="co-btn" onClick={() => setSubmitted(null)}>
            Send another message
          </button>
        </div>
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
    <form onSubmit={onSubmit} onFocus={guard.onInteract} noValidate className="co-form" aria-label="Contact form">
      <fieldset className="ct-topics">
        <legend>What can we help with?</legend>
        <div className="ct-topics__list">
          {CONTACT_TOPICS.map((item) => (
            <label key={item.id} className="ct-topic">
              <input
                type="radio"
                name="topic"
                value={item.id}
                checked={topic === item.id}
                onChange={() => setTopic(item.id)}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="co-form__row co-form__row--2">
        <FormField id={`${formId}-name`} label="Full name" error={errors.name}>
          <input {...field("name")} autoComplete="name" placeholder="Your name" />
        </FormField>
        <FormField id={`${formId}-email`} label="Work email" error={errors.email}>
          <input {...field("email")} type="email" autoComplete="email" inputMode="email" placeholder="you@company.com" />
        </FormField>
      </div>
      <div className="co-form__row co-form__row--2">
        <FormField id={`${formId}-phone`} label="Phone" optional error={errors.phone}>
          <input {...field("phone")} type="tel" autoComplete="tel" inputMode="tel" placeholder="+91" maxLength={32} />
        </FormField>
        <FormField id={`${formId}-company`} label="Company" optional>
          <input
            id={`${formId}-company`}
            name="company"
            autoComplete="organization"
            className="co-input"
            placeholder="Company or project"
          />
        </FormField>
      </div>
      <FormField id={`${formId}-message`} label="Message" error={errors.message}>
        <textarea
          {...field("message")}
          rows={6}
          maxLength={4000}
          defaultValue={initialMessage}
          placeholder="Site type and size, location, the products you are looking at, and your timeline."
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
          We use your details only to answer this enquiry. See our <Link href="/privacy">privacy policy</Link>.
        </p>
        <button type="submit" className="co-btn co-btn--primary" disabled={pending}>
          {pending ? "Sending…" : "Send message"}
          {pending ? null : <ArrowRight size={16} aria-hidden />}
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
