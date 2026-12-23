"use client";

import Script from "next/script";
import { useEffect } from "react";
import { useConsent } from "@/components/consent/ConsentProvider";
import { GA_MEASUREMENT_ID } from "@/lib/analytics";

/** Remove GA's own cookies (_ga, _ga_<id>) on this domain and its parent. */
function clearGaCookies() {
  const names = document.cookie
    .split(/;\s*/)
    .map((part) => part.split("=")[0])
    .filter((name) => name === "_ga" || name.startsWith("_ga_"));
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ""}`;
    }
  }
}

/**
 * Google Analytics 4, loaded only after the visitor accepts Analytics.
 * Nothing is requested from Google before that. Withdrawing consent stops
 * collection on the page at once and deletes the GA cookies. Advertising
 * features stay off (we run no ads). GA4 records page views on client-side
 * navigation by itself (enhanced measurement, browser history events).
 */
export function GoogleAnalytics() {
  const { allows, choice } = useConsent();
  const granted = allows("analytics");

  useEffect(() => {
    if (!GA_MEASUREMENT_ID || granted || !choice) return;
    // Consent withdrawn (or never given): switch the tag off if it was loaded.
    (window as unknown as Record<string, boolean>)[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
    window.gtag?.("consent", "update", { analytics_storage: "denied" });
    clearGaCookies();
  }, [granted, choice]);

  useEffect(() => {
    if (!GA_MEASUREMENT_ID || !granted) return;
    (window as unknown as Record<string, boolean>)[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
    window.gtag?.("consent", "update", { analytics_storage: "granted" });
  }, [granted]);

  if (!GA_MEASUREMENT_ID || !granted) return null;

  return (
    <>
      <Script
        id="ga4-src"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
gtag('js',new Date());
gtag('config','${GA_MEASUREMENT_ID}',{allow_google_signals:false,allow_ad_personalization_signals:false});`}
      </Script>
    </>
  );
}
