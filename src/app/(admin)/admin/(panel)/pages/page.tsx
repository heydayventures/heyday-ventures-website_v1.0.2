import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_PAGE_CATALOG,
  publicPathForSlug,
  sortAdminPages,
} from "@/lib/admin-pages";

export const metadata: Metadata = { title: "Pages · Admin" };

export default async function AdminPagesPage() {
  let pages: Array<{
    id: string;
    slug: string;
    title: string;
    status: "DRAFT" | "PUBLISHED";
    updatedAt: Date;
    _count: { blocks: number };
  }> = [];

  try {
    pages = await prisma.page.findMany({
      orderBy: { slug: "asc" },
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
        updatedAt: true,
        _count: { select: { blocks: true } },
      },
    });
  } catch {
    // DB offline
  }

  const ordered = sortAdminPages(pages);
  const known = new Set(ADMIN_PAGE_CATALOG.map((p) => p.slug));
  const missing = ADMIN_PAGE_CATALOG.filter((p) => !pages.some((x) => x.slug === p.slug));

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-2xl font-semibold">Pages</h1>
      <p className="mt-2 text-sm text-text-muted">
        Edit content for Home, Products, About Us, Careers, Downloads, and Contact
        Us. Publish to revalidate the public cache.
      </p>

      {missing.length > 0 ? (
        <p className="mt-4 rounded-md border border-border bg-surface px-4 py-3 text-sm text-text-muted">
          Missing from database: {missing.map((m) => m.slug).join(", ")}. Run{" "}
          <code className="text-accent">npx prisma db seed</code> to create them.
        </p>
      ) : null}

      <div className="mt-6 overflow-x-auto rounded-lg border border-border">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-surface text-text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Public path</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Blocks</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            {ordered.map((page) => {
              const catalog = ADMIN_PAGE_CATALOG.find((c) => c.slug === page.slug);
              return (
                <tr key={page.id} className="border-t border-border">
                  <td className="px-4 py-3 text-text">
                    <span className="font-medium">{page.title}</span>
                    {catalog ? (
                      <span className="ml-2 text-xs text-text-muted">
                        {catalog.group}
                      </span>
                    ) : !known.has(page.slug as (typeof ADMIN_PAGE_CATALOG)[number]["slug"]) ? (
                      <span className="ml-2 text-xs text-text-muted">Other</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-text-muted">
                    {publicPathForSlug(page.slug)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        page.status === "PUBLISHED"
                          ? "text-accent"
                          : "text-text-muted"
                      }
                    >
                      {page.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-muted">
                    {page._count.blocks}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/pages/${page.slug}`}
                      className="text-accent hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {pages.length === 0 ? (
          <p className="px-4 py-6 text-sm text-text-muted">
            No pages found. Run migrations + seed against MySQL.
          </p>
        ) : null}
      </div>
    </div>
  );
}
