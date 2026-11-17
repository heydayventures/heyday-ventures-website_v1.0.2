"use client";

import { useState } from "react";
import Link from "next/link";

export function PublishControls({
  slug,
  status,
}: {
  slug: string;
  status: "DRAFT" | "PUBLISHED";
}) {
  const [current, setCurrent] = useState(status);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function setStatus(next: "DRAFT" | "PUBLISHED") {
    setPending(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/pages/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) throw new Error("Update failed");
      setCurrent(next);
      setMessage(next === "PUBLISHED" ? "Published + cache revalidated." : "Set to draft.");
    } catch {
      setMessage("Could not update status.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface/70 p-4">
      <p className="text-sm text-text-muted">
        Status:{" "}
        <span className="font-semibold text-text">{current}</span>
      </p>
      <button
        type="button"
        disabled={pending || current === "PUBLISHED"}
        onClick={() => setStatus("PUBLISHED")}
        className="rounded-md bg-accent px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
      >
        Publish
      </button>
      <button
        type="button"
        disabled={pending || current === "DRAFT"}
        onClick={() => setStatus("DRAFT")}
        className="rounded-md border border-border px-3 py-1.5 text-sm text-text disabled:opacity-50"
      >
        Unpublish
      </button>
      <Link
        href={`/api/draft?slug=${encodeURIComponent(slug)}`}
        className="rounded-md border border-border px-3 py-1.5 text-sm text-accent"
      >
        Preview draft
      </Link>
      {message ? <p className="w-full text-xs text-text-muted">{message}</p> : null}
    </div>
  );
}
