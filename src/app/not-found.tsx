import type { Metadata } from "next";
import { MarketingChrome } from "@/components/marketing/MarketingChrome";
import { NotFoundView } from "@/components/marketing/NotFoundView";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

/**
 * Unknown URLs. Rendered here, outside (marketing)/loading.tsx, so the
 * response is a real 404 rather than a streamed 200.
 */
export default function NotFound() {
  return (
    <MarketingChrome>
      <NotFoundView />
    </MarketingChrome>
  );
}
