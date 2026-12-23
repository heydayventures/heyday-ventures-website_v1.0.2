import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { guardForm } from "@/lib/form-guard";
import { oneLine, sendMail } from "@/lib/mailer";
import { ContactSchema, composeContactMessage, contactTopicLabel } from "@/lib/validators/contact";

/**
 * Contact and careers forms. The submission is stored (admin panel) and
 * emailed to MAIL_TO; it succeeds if either works, so a database outage or a
 * mail outage alone never loses an enquiry.
 */
export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`contact:${ip}`, 5, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSec) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }
  const input = parsed.data;

  const guard = await guardForm(request, ip, {
    honeypot: input.website,
    formToken: input.formToken,
    recaptchaToken: input.recaptchaToken,
    action: (input.source ?? "").startsWith("/careers") ? "careers" : "contact",
    text: `${input.name} ${input.company ?? ""} ${input.message}`,
  });
  if (!guard.ok) {
    return guard.silent
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const message = composeContactMessage(input);
  const source = input.source || "/contact";
  const isCareers = source.startsWith("/careers");

  const saved = await prisma.contactSubmission
    .create({
      data: { name: input.name, email: input.email, company: input.company || null, message, source },
      select: { id: true },
    })
    .catch((error: unknown) => {
      console.error("[contact] save failed:", error instanceof Error ? error.message : error);
      return null;
    });

  const kind = isCareers ? "Job application" : contactTopicLabel(input.topic) ?? "Enquiry";
  const mail = await sendMail({
    subject: `[Website] ${kind}: ${oneLine(input.name, 60)}${input.company ? ` (${oneLine(input.company, 60)})` : ""}`,
    replyTo: input.email,
    text: [
      `${kind} from the website`,
      "",
      `Name:     ${input.name}`,
      `Email:    ${input.email}`,
      input.phone ? `Phone:    ${input.phone}` : null,
      input.company ? `Company:  ${input.company}` : null,
      `Page:     ${source}`,
      saved ? `Admin ID: ${saved.id}` : "Admin:    not stored (database unavailable), keep this email",
      "",
      message,
      "",
      "Reply to this email to answer the sender directly.",
    ]
      .filter((line) => line !== null)
      .join("\n"),
  });

  if (!saved && !mail.sent) {
    return NextResponse.json(
      { error: "We could not send your message right now. Please call or email us." },
      { status: 503 },
    );
  }
  return NextResponse.json({ ok: true, id: saved?.id ?? null });
}
