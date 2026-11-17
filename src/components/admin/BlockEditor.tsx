"use client";

import { useState } from "react";
import type { BlockType } from "@prisma/client";

type Block = {
  id: string;
  type: BlockType;
  key: string;
  content: Record<string, unknown>;
};

export function BlockEditor({
  block,
  onSaved,
}: {
  block: Block;
  onSaved?: (content: Record<string, unknown>) => void;
}) {
  const [content, setContent] = useState<Record<string, unknown>>(block.content);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setStatus("saving");
    setError(null);
    try {
      const res = await fetch(`/api/admin/blocks/${block.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Save failed");
      }
      const data = (await res.json()) as { block: { content: Record<string, unknown> } };
      setContent(data.block.content);
      onSaved?.(data.block.content);
      setStatus("saved");
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Save failed");
    }
  }

  return (
    <div className="rounded-lg border border-border bg-surface/70 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-accent">
            {block.type}
          </p>
          <p className="font-medium text-text">{block.key}</p>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={status === "saving"}
          className="rounded-md bg-accent px-3 py-1.5 text-sm font-semibold text-bg disabled:opacity-60"
        >
          {status === "saving" ? "Saving…" : "Save block"}
        </button>
      </div>

      {block.type === "HERO" ? (
        <div className="space-y-3">
          <Field
            label="Headline"
            value={String(content.headline ?? "")}
            onChange={(v) => setContent({ ...content, headline: v })}
          />
          <TextArea
            label="Subhead"
            value={String(content.subhead ?? "")}
            onChange={(v) => setContent({ ...content, subhead: v })}
          />
          <Field
            label="CTA label"
            value={String(content.ctaLabel ?? "")}
            onChange={(v) => setContent({ ...content, ctaLabel: v })}
          />
          <Field
            label="CTA href"
            value={String(content.ctaHref ?? "")}
            onChange={(v) => setContent({ ...content, ctaHref: v })}
          />
          <Field
            label="Image URL"
            value={String(content.imageUrl ?? "")}
            onChange={(v) => setContent({ ...content, imageUrl: v || null })}
          />
        </div>
      ) : null}

      {block.type === "TEXT_BLOCK" ? (
        <div className="space-y-3">
          <Field
            label="Title"
            value={String(content.title ?? "")}
            onChange={(v) => setContent({ ...content, title: v })}
          />
          <TextArea
            label="Body"
            value={String(content.body ?? "")}
            onChange={(v) => setContent({ ...content, body: v })}
          />
        </div>
      ) : null}

      {block.type === "CTA" ? (
        <div className="space-y-3">
          <Field
            label="Title"
            value={String(content.title ?? "")}
            onChange={(v) => setContent({ ...content, title: v })}
          />
          <TextArea
            label="Body"
            value={String(content.body ?? "")}
            onChange={(v) => setContent({ ...content, body: v })}
          />
          <Field
            label="CTA label"
            value={String(content.ctaLabel ?? "")}
            onChange={(v) => setContent({ ...content, ctaLabel: v })}
          />
          <Field
            label="CTA href"
            value={String(content.ctaHref ?? "")}
            onChange={(v) => setContent({ ...content, ctaHref: v })}
          />
        </div>
      ) : null}

      {block.type === "IMAGE_BLOCK" ? (
        <div className="space-y-3">
          <Field
            label="URL"
            value={String(content.url ?? "")}
            onChange={(v) => setContent({ ...content, url: v })}
          />
          <Field
            label="Alt"
            value={String(content.alt ?? "")}
            onChange={(v) => setContent({ ...content, alt: v })}
          />
        </div>
      ) : null}

      {!["HERO", "TEXT_BLOCK", "CTA", "IMAGE_BLOCK"].includes(block.type) ? (
        <TextArea
          label="JSON content"
          value={JSON.stringify(content, null, 2)}
          onChange={(v) => {
            try {
              setContent(JSON.parse(v) as Record<string, unknown>);
              setError(null);
            } catch {
              setError("Invalid JSON");
            }
          }}
        />
      ) : null}

      {status === "saved" ? (
        <p className="mt-3 text-xs text-accent">Saved.</p>
      ) : null}
      {error ? (
        <p className="mt-3 text-xs text-red-300" role="alert">
          {error}
        </p>
      ) : null}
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

function TextArea({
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
      <textarea
        value={value}
        rows={4}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-border bg-bg px-3 py-2 font-mono text-sm text-text outline-none focus:border-accent"
      />
    </label>
  );
}
