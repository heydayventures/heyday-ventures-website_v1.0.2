"use client";

import { useEffect, useState } from "react";

type Item = {
  id: string;
  title: string;
  body: string;
  href: string | null;
  isActive: boolean;
};

const empty = { title: "", body: "", href: "", isActive: true };

export function AnnouncementsManager() {
  const [items, setItems] = useState<Item[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/announcements");
    if (!res.ok) return;
    const data = (await res.json()) as { items: Item[] };
    setItems(data.items);
  }

  useEffect(() => {
    void load();
  }, []);

  async function save() {
    setError(null);
    const res = await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingId ?? undefined,
        title: form.title,
        body: form.body,
        href: form.href || null,
        isActive: form.isActive,
      }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error ?? "Save failed");
      return;
    }
    setForm(empty);
    setEditingId(null);
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete announcement?")) return;
    await fetch(`/api/admin/announcements?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3 rounded-lg border border-border bg-surface/70 p-4">
        <Field
          label="Title"
          value={form.title}
          onChange={(v) => setForm({ ...form, title: v })}
        />
        <label className="block text-sm">
          <span className="mb-1.5 block text-text-muted">Body</span>
          <textarea
            rows={4}
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            className="w-full rounded-md border border-border bg-bg px-3 py-2 text-text outline-none focus:border-accent"
          />
        </label>
        <Field
          label="Href (optional)"
          value={form.href}
          onChange={(v) => setForm({ ...form, href: v })}
        />
        <label className="inline-flex items-center gap-2 text-sm text-text">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          />
          Active
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void save()}
            className="rounded-md bg-accent px-3 py-1.5 text-sm font-semibold text-bg"
          >
            {editingId ? "Update" : "Create"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(empty);
              }}
              className="rounded-md border border-border px-3 py-1.5 text-sm"
            >
              Cancel
            </button>
          ) : null}
        </div>
        {error ? <p className="text-xs text-red-300">{error}</p> : null}
      </div>

      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="rounded-lg border border-border bg-surface/70 p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-text">
                  {item.title}{" "}
                  {!item.isActive ? (
                    <span className="text-xs text-text-muted">(inactive)</span>
                  ) : null}
                </p>
                <p className="mt-1 text-sm text-text-muted line-clamp-3">
                  {item.body}
                </p>
              </div>
              <div className="flex gap-2 text-sm">
                <button
                  type="button"
                  className="text-accent"
                  onClick={() => {
                    setEditingId(item.id);
                    setForm({
                      title: item.title,
                      body: item.body,
                      href: item.href ?? "",
                      isActive: item.isActive,
                    });
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="text-red-300"
                  onClick={() => void remove(item.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block text-text-muted">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-border bg-bg px-3 py-2 text-text outline-none focus:border-accent"
      />
    </label>
  );
}
