"use client";

import { useEffect, useState } from "react";

type Item = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  message: string;
  source: string | null;
  isRead: boolean;
  createdAt: string;
};

export function SubmissionsInbox() {
  const [items, setItems] = useState<Item[]>([]);

  async function load() {
    const res = await fetch("/api/admin/submissions");
    if (!res.ok) return;
    const data = (await res.json()) as { items: Item[] };
    setItems(data.items);
  }

  useEffect(() => {
    void load();
  }, []);

  async function mark(id: string, isRead: boolean) {
    await fetch("/api/admin/submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isRead }),
    });
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isRead } : item)),
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={item.id}
          className="rounded-lg border border-border bg-surface/70 p-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-medium text-text">
                {item.name}{" "}
                <span className="text-sm font-normal text-text-muted">
                  &lt;{item.email}&gt;
                </span>
                {!item.isRead ? (
                  <span className="ml-2 text-xs text-accent">NEW</span>
                ) : null}
              </p>
              {item.company ? (
                <p className="text-xs text-text-muted">{item.company}</p>
              ) : null}
              <p className="mt-2 whitespace-pre-wrap text-sm text-text">
                {item.message}
              </p>
              <p className="mt-2 text-xs text-text-muted">
                {new Date(item.createdAt).toLocaleString()} · {item.source}
              </p>
            </div>
            <button
              type="button"
              className="text-sm text-accent"
              onClick={() => void mark(item.id, !item.isRead)}
            >
              Mark {item.isRead ? "unread" : "read"}
            </button>
          </div>
        </li>
      ))}
      {items.length === 0 ? (
        <p className="text-sm text-text-muted">No submissions yet.</p>
      ) : null}
    </ul>
  );
}
