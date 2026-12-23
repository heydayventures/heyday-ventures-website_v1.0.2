import { NextResponse } from "next/server";
import { findCatalogProduct } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { guardForm } from "@/lib/form-guard";
import { oneLine, sendMail } from "@/lib/mailer";
import { QUOTE_FIELDS, QuoteRequestSchema, type QuoteFieldErrors } from "@/lib/validators/quote";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`quote:${ip}`, 5, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSec) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = QuoteRequestSchema.safeParse(body);
  if (!parsed.success) {
    // Per-field messages the drawer shows under each input (same schema as the browser).
    const fields: QuoteFieldErrors = {};
    let other: string | null = null;
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (QUOTE_FIELDS.includes(key as never)) fields[key as keyof QuoteFieldErrors] ??= issue.message;
      else other ??= key === "lines" ? issue.message : null;
    }
    return NextResponse.json(
      {
        error: other ?? (Object.keys(fields).length > 0 ? "Please check the highlighted fields." : "The request could not be read. Please reload the page and try again."),
        fields,
      },
      { status: 400 },
    );
  }

  // Products saved in an older quote list may no longer be sold (e.g. discontinued models).
  const unknown = parsed.data.lines.filter((line) => !findCatalogProduct(line.productId));
  if (unknown.length > 0) {
    return NextResponse.json(
      {
        error: `${unknown.map((line) => line.name).join(", ")} ${unknown.length === 1 ? "is" : "are"} no longer available. Remove ${unknown.length === 1 ? "it" : "them"} from the list and send again.`,
        unknownProducts: unknown.map((line) => line.productId),
      },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const guard = await guardForm(request, ip, {
    honeypot: input.website,
    formToken: input.formToken,
    recaptchaToken: input.recaptchaToken,
    action: "quote",
    text: `${input.name} ${input.company ?? ""} ${input.message}`,
  });
  if (!guard.ok) {
    return guard.silent
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  // Stored for the admin panel and emailed to MAIL_TO; either one is enough.
  const saved = await prisma.bomQuoteRequest
    .create({
      data: {
        name: input.name,
        email: input.email,
        company: input.company || null,
        phone: input.phone || null,
        message: input.message,
        lines: input.lines,
        source: input.source || "/products",
      },
      select: { id: true },
    })
    .catch((error: unknown) => {
      console.error("[quotes] save failed:", error instanceof Error ? error.message : error);
      return null;
    });

  const units = input.lines.reduce((sum, line) => sum + line.quantity, 0);
  const mail = await sendMail({
    subject: `[Website] Quote request: ${oneLine(input.name, 60)}${input.company ? ` (${oneLine(input.company, 60)})` : ""}, ${input.lines.length} lines`,
    replyTo: input.email,
    text: [
      "Quote request from the website",
      "",
      `Name:     ${input.name}`,
      `Email:    ${input.email}`,
      input.phone ? `Phone:    ${input.phone}` : null,
      input.company ? `Company:  ${input.company}` : null,
      `Page:     ${input.source || "/products"}`,
      saved ? `Admin ID: ${saved.id}` : "Admin:    not stored (database unavailable), keep this email",
      "",
      `Items (${input.lines.length} lines, ${units} units):`,
      ...input.lines.map((line) => `  ${String(line.quantity).padStart(3)} x ${line.name} (${line.sku})`),
      "",
      input.message,
      "",
      "Reply to this email to answer the sender directly.",
    ]
      .filter((line) => line !== null)
      .join("\n"),
  });

  if (!saved && !mail.sent) {
    return NextResponse.json(
      { error: "Unable to send the quote request right now. Please call or email us." },
      { status: 503 },
    );
  }
  return NextResponse.json({ ok: true, id: saved?.id ?? null });
}
