import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { PreviewBanner } from "@/components/marketing/PreviewBanner";
import { AnnouncementPopup } from "@/components/marketing/AnnouncementPopup";
import { BomProvider } from "@/components/marketing/catalog/BomProvider";
import { QuoteDock } from "@/components/marketing/catalog/QuoteDock";
import { FooterWatch } from "@/components/marketing/FooterWatch";
import { ConsentProvider } from "@/components/consent/ConsentProvider";
import { CookieBanner } from "@/components/consent/CookieBanner";
import { GoogleAnalytics } from "@/components/consent/GoogleAnalytics";
import { getActiveAnnouncements } from "@/lib/content";
import { JsonLd } from "@/components/marketing/JsonLd";
import { COMPANY } from "@/lib/company";
import { getSiteUrl } from "@/lib/site";

/** Organization and WebSite structured data, on every public page. */
function organizationLd() {
  const site = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site}/#organization`,
        name: COMPANY.name,
        url: site,
        logo: `${site}/brand/heyday-logo.png`,
        email: COMPANY.email,
        telephone: COMPANY.tollFree.e164,
        address: {
          "@type": "PostalAddress",
          streetAddress: COMPANY.address.street,
          addressLocality: COMPANY.address.locality,
          addressRegion: COMPANY.address.region,
          postalCode: COMPANY.address.postalCode,
          addressCountry: COMPANY.address.country,
        },
        hasMap: COMPANY.mapsUrl,
        areaServed: "IN",
        sameAs: [COMPANY.social.linkedin, COMPANY.social.instagram],
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "sales",
            telephone: COMPANY.tollFree.e164,
            email: COMPANY.email,
            areaServed: "IN",
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${site}/#website`,
        name: COMPANY.name,
        url: site,
        inLanguage: "en-IN",
        publisher: { "@id": `${site}/#organization` },
      },
    ],
  };
}

/** Header, footer, quote list, consent and analytics around every public page (and the 404). */
export async function MarketingChrome({
  preview = false,
  children,
}: {
  preview?: boolean;
  children: React.ReactNode;
}) {
  // Bounded by a timeout + cool-down in lib/content — never blocks the page.
  const [first] = await getActiveAnnouncements();
  const announcement = first
    ? { id: first.id, title: first.title, body: first.body, href: first.href }
    : null;

  return (
    <ConsentProvider>
      <BomProvider>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <JsonLd data={organizationLd()} />
        {preview ? <PreviewBanner /> : null}
        <SiteHeader previewOffset={preview} />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
        <AnnouncementPopup announcement={announcement} />
        <QuoteDock />
        <FooterWatch />
        <CookieBanner />
        <GoogleAnalytics />
      </BomProvider>
    </ConsentProvider>
  );
}
