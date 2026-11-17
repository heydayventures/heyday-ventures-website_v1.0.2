"use client";

import { usePathname } from "next/navigation";

export function PreviewBanner() {
  const pathname = usePathname() || "/";
  const href = `/api/draft/disable?redirect=${encodeURIComponent(pathname)}`;

  return (
    <div className="fixed inset-x-0 top-0 z-[60] border-b border-accent/50 bg-accent px-4 py-2.5 text-center text-sm text-white shadow-md">
      Draft preview mode is on.{" "}
      {/* Hard navigation so draft-mode cookies clear reliably */}
      <a
        href={href}
        className="font-semibold underline underline-offset-2 hover:opacity-90"
      >
        Exit preview
      </a>
    </div>
  );
}
