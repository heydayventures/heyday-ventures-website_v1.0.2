"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Download,
  FileArchive,
  FileSpreadsheet,
  FileText,
  type LucideIcon,
} from "lucide-react";
import {
  HOME_RESOURCES,
  RESOURCE_CATEGORIES,
  type ResourceCategory,
  type ResourceKind,
} from "@/lib/home-impact";
import { cn } from "@/lib/utils";

const KIND_STYLE: Record<ResourceKind, { chip: string; icon: LucideIcon }> = {
  PDF: { chip: "bg-accent/10 text-accent border-accent/25", icon: FileText },
  XLSX: {
    chip: "bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:text-emerald-300",
    icon: FileSpreadsheet,
  },
  ZIP: {
    chip: "bg-amber-500/10 text-amber-800 border-amber-500/25 dark:text-amber-300",
    icon: FileArchive,
  },
  DOC: {
    chip: "bg-sky-500/10 text-sky-800 border-sky-500/25 dark:text-sky-300",
    icon: FileText,
  },
};

type Filter = "All" | ResourceCategory;

export function HomeResourcesRail({
  className,
  showLibraryLink = true,
}: {
  className?: string;
  /** Hide "Open library" when this rail already is the downloads page. */
  showLibraryLink?: boolean;
}) {
  const [filter, setFilter] = useState<Filter>("All");

  const counts = useMemo(() => {
    const map = new Map<Filter, number>([["All", HOME_RESOURCES.length]]);
    for (const item of HOME_RESOURCES) {
      map.set(item.category, (map.get(item.category) ?? 0) + 1);
    }
    return map;
  }, []);

  const items =
    filter === "All"
      ? HOME_RESOURCES
      : HOME_RESOURCES.filter((item) => item.category === filter);

  const filters: Filter[] = ["All", ...RESOURCE_CATEGORIES];

  return (
    <section className={cn("border-t border-border bg-surface", className)}>
      <div className="mx-auto w-full max-w-[min(100%,90rem)] px-[clamp(0.85rem,2.5vw,1.75rem)] py-14 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Resources
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-text sm:text-3xl">
              Datasheets & downloads
            </h2>
            <p className="mt-2 max-w-xl text-sm text-text-muted">
              Technical packs for EPCs, operators, and partners — ready when you need them.
            </p>
          </div>
          {showLibraryLink ? (
            <Link
              href="/downloads"
              className="text-sm font-semibold text-text-muted transition-colors hover:text-accent"
            >
              Open library →
            </Link>
          ) : null}
        </div>

        <div
          role="group"
          aria-label="Filter resources"
          className="neu-inset mt-8 inline-flex max-w-full flex-wrap gap-1 rounded-full p-1"
        >
          {filters.map((name) => {
            const active = filter === name;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(name)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-200",
                  active
                    ? "bg-surface text-text shadow-[0_1px_3px_rgba(20,24,32,0.12)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.4)]"
                    : "text-text-muted hover:text-text",
                )}
              >
                {name}
                <span
                  className={cn(
                    "font-mono text-[10px]",
                    active ? "text-accent" : "opacity-60",
                  )}
                >
                  {counts.get(name) ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 overflow-hidden rounded-[1.25rem] border border-border">
          <div className="hidden grid-cols-[minmax(0,2.4fr)_minmax(0,1.1fr)_minmax(0,1fr)_5rem_3rem] items-center gap-4 border-b border-border bg-[color-mix(in_oklab,var(--color-surface)_94%,var(--color-text)_3%)] px-5 py-3 font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted md:grid">
            <span>Document</span>
            <span>Product</span>
            <span>Category</span>
            <span>Size</span>
            <span className="sr-only">Download</span>
          </div>

          <ul className="divide-y divide-border">
            {items.map((item) => {
              const kind = KIND_STYLE[item.kind];
              const Icon = kind.icon;
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 bg-surface px-4 py-4 transition-colors duration-200 hover:bg-[color-mix(in_oklab,var(--color-surface)_96%,var(--color-accent)_4%)] sm:px-5 md:grid-cols-[minmax(0,2.4fr)_minmax(0,1.1fr)_minmax(0,1fr)_5rem_3rem]"
                  >
                    <span className="flex min-w-0 items-center gap-3.5">
                      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border text-text-muted transition-colors group-hover:text-accent">
                        <Icon size={18} />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2">
                          <span className="truncate font-display text-[0.95rem] font-semibold tracking-tight text-text">
                            {item.title}
                          </span>
                          <span
                            className={cn(
                              "inline-flex shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.08em]",
                              kind.chip,
                            )}
                          >
                            {item.kind}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-sm text-text-muted">
                          {item.blurb}
                        </span>
                      </span>
                    </span>
                    <span className="hidden truncate text-sm text-text md:block">
                      {item.product}
                    </span>
                    <span className="hidden text-sm text-text-muted md:block">
                      {item.category}
                    </span>
                    <span className="hidden font-mono text-xs text-text-muted md:block">
                      {item.size}
                    </span>
                    <span className="inline-flex size-9 items-center justify-center justify-self-end rounded-full border border-border text-text-muted transition-colors group-hover:border-accent/40 group-hover:bg-accent group-hover:text-white">
                      <Download size={15} aria-hidden />
                      <span className="sr-only">Download {item.title}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
