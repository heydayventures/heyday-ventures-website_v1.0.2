"use client";

import Link from "next/link";
import { useEffect } from "react";
import { COMPANY } from "@/lib/company";

/** Shown when a public page fails to render. Never exposes the error itself. */
export default function MarketingError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Server logs hold the details; the digest ties a report to them.
    console.error(error.digest ?? error.message);
  }, [error]);

  return (
    <div className="site-shell flex min-h-[60dvh] flex-col items-start justify-center py-24">
      <p className="type-kicker text-sm text-accent">Something went wrong</p>
      <h1 className="mt-3 font-display text-3xl font-semibold text-text sm:text-4xl">This page didn&apos;t load</h1>
      <p className="mt-3 max-w-xl text-text-muted">
        Please try again. If it keeps happening, call us on {COMPANY.tollFree.display} or email {COMPANY.email}
        {error.digest ? ` and quote reference ${error.digest}` : ""}.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Try again
        </button>
        <Link href="/" className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-text">
          Back to home
        </Link>
      </div>
    </div>
  );
}
