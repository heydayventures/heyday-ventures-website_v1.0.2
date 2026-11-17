import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parsePageBlocks } from "@/lib/validators/blocks";

const PatchSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  seoTitle: z.string().max(255).nullable().optional(),
  seoDesc: z.string().max(5000).nullable().optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string[] }> },
) {
  const gate = await requireAdmin();
  if (!gate.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: gate.status });
  }

  const { slug: parts } = await context.params;
  const slug = parts.join("/");
  const page = await prisma.page.findUnique({
    where: { slug },
    include: { blocks: { orderBy: { sortOrder: "asc" } } },
  });

  if (!page) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    page: {
      ...page,
      blocks: parsePageBlocks(page.blocks),
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string[] }> },
) {
  const gate = await requireAdmin();
  if (!gate.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: gate.status });
  }

  const { slug: parts } = await context.params;
  const slug = parts.join("/");
  const body = await request.json().catch(() => null);
  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const existing = await prisma.page.findUnique({ where: { slug } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data = parsed.data;
  const page = await prisma.page.update({
    where: { slug },
    data: {
      title: data.title,
      seoTitle: data.seoTitle === undefined ? undefined : data.seoTitle,
      seoDesc: data.seoDesc === undefined ? undefined : data.seoDesc,
      status: data.status,
      publishedAt:
        data.status === "PUBLISHED"
          ? (existing.publishedAt ?? new Date())
          : data.status === "DRAFT"
            ? null
            : undefined,
    },
  });

  revalidateTag(`page:${slug}`);
  revalidateTag("pages");

  return NextResponse.json({ page });
}
