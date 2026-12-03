import type { Metadata } from "next";
import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Admin",
};

export default async function AdminDashboardPage() {
  const session = await auth();

  let counts = { pages: 0, media: 0, announcements: 0, unread: 0, openQuotes: 0 };
  try {
    const [pages, media, announcements, unread] = await Promise.all([
      prisma.page.count(),
      prisma.mediaAsset.count(),
      prisma.announcement.count(),
      prisma.contactSubmission.count({ where: { isRead: false } }),
    ]);
    counts = { pages, media, announcements, unread, openQuotes: 0 };
  } catch {
    // DB may be offline during local setup
  }
  try {
    counts.openQuotes = await prisma.bomQuoteRequest.count({ where: { status: "NEW" } });
  } catch {
    // Catalog tables may still be unmigrated.
  }

  const cards = [
    { label: "Pages", value: counts.pages, href: "/admin/pages" },
    { label: "Media", value: counts.media, href: "/admin/media" },
    {
      label: "Announcements",
      value: counts.announcements,
      href: "/admin/announcements",
    },
    {
      label: "Unread submissions",
      value: counts.unread,
      href: "/admin/submissions",
    },
    {
      label: "Open quotes",
      value: counts.openQuotes,
      href: "/admin/quotes",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-2xl font-semibold">Dashboard</h1>
      <p className="mt-2 text-sm text-text-muted">
        Signed in as {session?.user?.email}
        {session?.user?.role ? ` · ${session.user.role}` : null}
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-lg border border-border bg-surface/70 p-4 transition-colors hover:border-accent/40"
          >
            <p className="type-kicker text-xs text-text-muted">
              {card.label}
            </p>
            <p className="mt-2 font-display text-3xl font-semibold text-text">
              {card.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/api/draft?slug=home"
          className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-bg"
        >
          Preview home draft
        </Link>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/admin/login" });
          }}
        >
          <button
            type="submit"
            className="rounded-md border border-border px-4 py-2 text-sm text-text-muted hover:text-text"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
