import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { CONTACT_TOPICS, type ContactTopic } from "@/lib/contact-topics";

const TOPIC_IDS = CONTACT_TOPICS.map((topic) => topic.id) as [ContactTopic, ...ContactTopic[]];
const TOPIC_LABEL = Object.fromEntries(CONTACT_TOPICS.map((topic) => [topic.id, topic.label])) as Record<
  ContactTopic,
  string
>;

const ContactSchema = z.object({
  name: z.string().trim().min(1).max(255),
  email: z.string().trim().email().max(255),
  company: z.string().trim().max(255).optional().nullable(),
  phone: z
    .string()
    .trim()
    .max(32)
    .regex(/^[+()\d\s-]*$/, "Use digits, spaces, + ( ) or -")
    .optional()
    .nullable(),
  topic: z.enum(TOPIC_IDS).optional().nullable(),
  message: z.string().trim().min(12).max(5000),
  source: z.string().trim().max(512).optional().nullable(),
  /** Honeypot: real visitors never see or fill this field. */
  website: z.string().max(512).optional().nullable(),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limited = rateLimit(`contact:${ip}`, 5, 60_000);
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

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  // Bots fill every field; answer as if it worked and store nothing.
  if (parsed.data.website) {
    return NextResponse.json({ ok: true });
  }

  // Topic and phone have no columns of their own; they lead the message.
  const header = [
    parsed.data.topic ? `Topic: ${TOPIC_LABEL[parsed.data.topic]}` : null,
    parsed.data.phone ? `Phone: ${parsed.data.phone}` : null,
  ].filter(Boolean);
  const message = header.length > 0 ? `${header.join("\n")}\n\n${parsed.data.message}` : parsed.data.message;

  try {
    const submission = await prisma.contactSubmission.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        company: parsed.data.company || null,
        message,
        source: parsed.data.source || "/contact",
      },
      select: { id: true },
    });

    return NextResponse.json({ ok: true, id: submission.id });
  } catch {
    return NextResponse.json(
      { error: "Unable to save message right now." },
      { status: 503 },
    );
  }
}
