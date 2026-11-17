import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  BlockContentByType,
  parseBlockContent,
} from "@/lib/validators/blocks";

const PatchSchema = z.object({
  content: z.unknown(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const gate = await requireAdmin();
  if (!gate.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: gate.status });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const block = await prisma.contentBlock.findUnique({
    where: { id },
    include: { page: { select: { slug: true } } },
  });
  if (!block) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const schema = BlockContentByType[block.type];
  const contentResult = schema.safeParse(parsed.data.content ?? {});
  if (!contentResult.success) {
    return NextResponse.json(
      { error: "Block validation failed", details: contentResult.error.flatten() },
      { status: 400 },
    );
  }

  const updated = await prisma.contentBlock.update({
    where: { id },
    data: { content: contentResult.data as Prisma.InputJsonValue },
  });

  revalidateTag(`page:${block.page.slug}`);
  revalidateTag("pages");

  return NextResponse.json({
    block: {
      ...updated,
      content: parseBlockContent(updated.type, updated.content),
    },
  });
}
