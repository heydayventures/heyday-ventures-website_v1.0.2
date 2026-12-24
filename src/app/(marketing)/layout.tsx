import { draftMode } from "next/headers";
import { MarketingChrome } from "@/components/marketing/MarketingChrome";

/**
 * Marketing routes are prerendered so links prefetch the whole page and
 * navigation is instant. CMS edits invalidate via `revalidateTag`; the
 * interval is a safety net for builds that ran while the database was down.
 */
export const revalidate = 300;

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isEnabled } = await draftMode();
  return <MarketingChrome preview={isEnabled}>{children}</MarketingChrome>;
}
