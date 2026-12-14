import { draftMode } from "next/headers";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { PreviewBanner } from "@/components/marketing/PreviewBanner";
import { AnnouncementPopup } from "@/components/marketing/AnnouncementPopup";
import { BomProvider } from "@/components/marketing/catalog/BomProvider";
import { QuoteDock } from "@/components/marketing/catalog/QuoteDock";
import { FooterWatch } from "@/components/marketing/FooterWatch";
import { getActiveAnnouncements } from "@/lib/content";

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

  // Bounded by a timeout + cool-down in lib/content — never blocks the page.
  const [first] = await getActiveAnnouncements();
  const announcement = first
    ? { id: first.id, title: first.title, body: first.body, href: first.href }
    : null;

  return (
    <BomProvider>
      {isEnabled ? <PreviewBanner /> : null}
      <SiteHeader previewOffset={isEnabled} />
      <main className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <AnnouncementPopup announcement={announcement} />
      <QuoteDock />
      <FooterWatch />
    </BomProvider>
  );
}
