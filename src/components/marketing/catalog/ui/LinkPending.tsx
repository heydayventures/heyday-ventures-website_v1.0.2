"use client";

import { useLinkStatus } from "next/link";

/**
 * Renders a small activity dot while its parent <Link> navigation is in
 * flight. Filter changes are server round-trips, so without this the bar
 * looks unresponsive on a slow connection.
 */
export function LinkPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return <span className="catalog-pending" aria-hidden />;
}
