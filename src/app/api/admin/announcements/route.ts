import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const UpsertSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1).max(255),
  body: z.string().trim().min(1).max(20000),
  // Only a path on this site or an http(s) link: never javascript: or data: URLs.
  href: z
    .string()
    .trim()
    .max(2048)
    .refine((value) => value === "" || /^\/(?!\/)/.test(value) || /^https?:\/\//i.test(value), {
      message: "Link must start with / or https://",
    })
    .nullable()
    .optional(),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const gate = await requireAdmin();
  if (!gate.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: gate.status });
  }

  const items = await prisma.announcement.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: gate.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = UpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = {
    title: parsed.data.title,
    body: parsed.data.body,
    href: parsed.data.href || null,
    isActive: parsed.data.isActive ?? true,
  };

  const item = parsed.data.id
    ? await prisma.announcement.update({
        where: { id: parsed.data.id },
        data,
      })
    : await prisma.announcement.create({ data });

  revalidateTag("announcements");
  return NextResponse.json({ item });
}

export async function DELETE(request: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: gate.status });
  }

  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  await prisma.announcement.delete({ where: { id } });
  revalidateTag("announcements");
  return NextResponse.json({ ok: true });
}
