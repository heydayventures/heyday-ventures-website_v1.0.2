import { NextResponse } from "next/server";
import { z } from "zod";
import { findCatalogProduct } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const LineSchema = z.object({
  productId: z.string().trim().min(1).max(191),
  sku: z.string().trim().min(1).max(191),
  name: z.string().trim().min(1).max(255),
  quantity: z.number().int().min(1).max(999),
});

const QuoteSchema = z.object({
  name: z.string().trim().min(1).max(255),
  email: z.string().trim().email().max(255),
  company: z.string().trim().max(255).optional().nullable(),
  phone: z.string().trim().max(64).optional().nullable(),
  message: z.string().trim().min(12).max(5000),
  source: z.string().trim().max(512).optional().nullable(),
  lines: z.array(LineSchema).min(1).max(40),
});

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

  const parsed = QuoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const unknown = parsed.data.lines.filter((line) => !findCatalogProduct(line.productId));
  if (unknown.length > 0) {
    return NextResponse.json(
      { error: "Unknown catalog item", productIds: unknown.map((line) => line.productId) },
      { status: 400 },
    );
  }

  try {
    const quote = await prisma.bomQuoteRequest.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        company: parsed.data.company || null,
        phone: parsed.data.phone || null,
        message: parsed.data.message,
        lines: parsed.data.lines,
        source: parsed.data.source || "/products",
      },
      select: { id: true },
    });

    return NextResponse.json({ ok: true, id: quote.id });
  } catch {
    return NextResponse.json(
      { error: "Unable to save the quote request right now." },
      { status: 503 },
    );
  }
}
