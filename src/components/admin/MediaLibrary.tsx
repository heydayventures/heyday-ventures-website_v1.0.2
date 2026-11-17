"use client";

import { useEffect, useState } from "react";
import { MAX_UPLOAD_BYTES } from "@/lib/media-constants";

type MediaItem = {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  alt: string | null;
  createdAt: string;
};

export function MediaLibrary() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/media");
    if (!res.ok) {
      setError("Failed to load media");
      return;
    }
    const data = (await res.json()) as { items: MediaItem[] };
    setItems(data.items);
  }

  useEffect(() => {
    void load();
  }, []);

  async function onUpload(fileList: FileList | null) {
    if (!fileList?.[0]) return;
    const file = fileList[0];
    setError(null);
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/media", { method: "POST", body: form });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error ?? "Upload failed");
      }
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this file from disk and library?")) return;
    const res = await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setError("Delete failed");
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-border bg-surface/70 p-4">
        <p className="text-sm text-text-muted">
          Files are stored outside <code className="text-accent">public/</code>{" "}
          under <code className="text-accent">MEDIA_ROOT</code> and served via{" "}
          <code className="text-accent">/api/uploads/…</code>. Max{" "}
          {Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))}MB. JPEG/PNG/WebP/GIF/SVG.
        </p>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
          disabled={uploading}
          className="mt-4 block w-full text-sm text-text"
          onChange={(e) => void onUpload(e.target.files)}
        />
        {uploading ? (
          <p className="mt-2 text-xs text-accent">Uploading…</p>
        ) : null}
        {error ? (
          <p className="mt-2 text-xs text-red-300" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-lg border border-border bg-surface/70"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.url}
              alt={item.alt ?? item.filename}
              className="h-40 w-full object-cover bg-bg"
            />
            <div className="space-y-2 p-3">
              <p className="truncate text-sm text-text">{item.filename}</p>
              <p className="truncate text-xs text-text-muted">{item.url}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="text-xs text-accent"
                  onClick={() => navigator.clipboard.writeText(item.url)}
                >
                  Copy URL
                </button>
                <button
                  type="button"
                  className="text-xs text-red-300"
                  onClick={() => void onDelete(item.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-text-muted">No media uploaded yet.</p>
      ) : null}
    </div>
  );
}
