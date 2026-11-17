import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parsePageBlocks } from "@/lib/validators/blocks";
import { BlockEditor } from "@/components/admin/BlockEditor";
import { PublishControls } from "@/components/admin/PublishControls";
import { publicPathForSlug } from "@/lib/admin-pages";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Edit ${slug.join("/")} · Admin` };
}

export default async function AdminPageEditorPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug: parts } = await params;
  const slug = parts.join("/");
  const page = await prisma.page
    .findUnique({
      where: { slug },
      include: { blocks: { orderBy: { sortOrder: "asc" } } },
    })
    .catch(() => null);

  if (!page) notFound();

  const blocks = parsePageBlocks(page.blocks);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">{page.title}</h1>
        <p className="mt-1 text-sm text-text-muted">
          Public path: {publicPathForSlug(page.slug)}
          <span className="mx-2 text-border">·</span>
          CMS slug: {page.slug}
        </p>
      </div>

      <PublishControls slug={page.slug} status={page.status} />

      <div className="space-y-4">
        {blocks.map((block) => (
          <BlockEditor
            key={block.id}
            block={{
              id: block.id,
              type: block.type,
              key: block.key,
              content: block.content as Record<string, unknown>,
            }}
          />
        ))}
      </div>
    </div>
  );
}
