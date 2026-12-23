import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { LegalDoc } from "@/components/marketing/LegalDoc";
import { CookieSettingsButton } from "@/components/consent/ConsentProvider";
import { CONSENT_COOKIE, CONSENT_MAX_AGE_DAYS } from "@/lib/consent";
import { GA_MEASUREMENT_ID } from "@/lib/analytics";

export const metadata: Metadata = buildMetadata({
  title: "Cookie Policy",
  description:
    "Which cookies and browser storage the Heyday Ventures website uses, why, for how long, and how to accept, reject or change your choice.",
  path: "/cookies",
});

const LINK = "font-medium text-accent hover:brightness-110";

/** Everything this site stores in the browser. Keep in step with the code (lib/consent.ts). */
const STORAGE = [
  {
    name: CONSENT_COOKIE,
    type: "Cookie (first party)",
    purpose: "Remembers your cookie choice so we don't ask on every page.",
    lasts: `${CONSENT_MAX_AGE_DAYS / 30} months`,
    category: "Strictly necessary",
  },
  {
    name: "heyday-theme",
    type: "Local storage",
    purpose: "Remembers light or dark mode when you switch it.",
    lasts: "Until you clear it",
    category: "Strictly necessary",
  },
  {
    name: "Quote list and compare list",
    type: "Session storage",
    purpose: "Keeps the products you added to a quote or comparison while you browse.",
    lasts: "Until you close the tab",
    category: "Strictly necessary",
  },
  {
    name: "Announcement dismissed",
    type: "Local storage",
    purpose: "Stops showing an announcement after you close it.",
    lasts: "Until you clear it",
    category: "Strictly necessary",
  },
  {
    name: "_GRECAPTCHA",
    type: "Cookie (Google reCAPTCHA)",
    purpose: "Set by Google only when you use one of our forms, to tell people from spam bots.",
    lasts: "6 months",
    category: "Strictly necessary (security)",
  },
  {
    name: "authjs.* (session, CSRF)",
    type: "Cookie (first party)",
    purpose: "Secure sign-in to the admin panel for Heyday staff. Not set for visitors.",
    lasts: "Session, up to 30 days",
    category: "Strictly necessary",
  },
] as const;

/** Set only after the visitor accepts Analytics (components/consent/GoogleAnalytics.tsx). */
const ANALYTICS = [
  {
    name: "_ga",
    type: "Cookie (first party, Google Analytics)",
    purpose: "Tells visits apart with a random ID, so visits can be counted.",
    lasts: "2 years",
    category: "Analytics",
  },
  {
    name: "_ga_<ID>",
    type: "Cookie (first party, Google Analytics)",
    purpose: "Keeps the state of the current visit (session).",
    lasts: "2 years",
    category: "Analytics",
  },
] as const;

const ROWS = GA_MEASUREMENT_ID ? [...STORAGE, ...ANALYTICS] : STORAGE;

export default function CookiesPage() {
  return (
    <LegalDoc
      title="Cookie Policy"
      description="Which cookies and browser storage this website uses, and how you choose."
      sections={[
        {
          heading: "What are cookies?",
          body: (
            <p>
              Cookies are small text files a website stores in your browser. Similar technologies include local
              storage and session storage. This policy covers all of them.
            </p>
          ),
        },
        {
          heading: "What we use",
          body: (
            <>
              <p>
                Strictly necessary cookies and storage run the site or remember something you asked for; they need no
                consent. {GA_MEASUREMENT_ID
                  ? "If you accept analytics cookies, Google Analytics 4 measures how the site is used, in aggregate. It loads only after you accept, with advertising features switched off. "
                  : ""}
                We do not use advertising or social-media tracking, and our fonts are served from our own site.
              </p>
              <div className="overflow-x-auto">
                <table className="mt-2 w-full min-w-[36rem] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-text">
                      <th className="py-2 pr-4 font-semibold">Name</th>
                      <th className="py-2 pr-4 font-semibold">Type</th>
                      <th className="py-2 pr-4 font-semibold">Purpose</th>
                      <th className="py-2 pr-4 font-semibold">Lasts</th>
                      <th className="py-2 font-semibold">Category</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ROWS.map((row) => (
                      <tr key={row.name} className="border-b border-border/60 align-top">
                        <td className="py-2 pr-4 font-mono text-xs text-text">{row.name}</td>
                        <td className="py-2 pr-4">{row.type}</td>
                        <td className="py-2 pr-4">{row.purpose}</td>
                        <td className="py-2 pr-4">{row.lasts}</td>
                        <td className="py-2">{row.category}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ),
        },
        {
          heading: "Optional cookies",
          body: (
            <p>
              Optional tools load only after you accept their category in the cookie banner, and every optional
              category is off until you turn it on. If you withdraw consent, we stop the tool on the page and delete
              its cookies. Google&rsquo;s own use of analytics data is described in{" "}
              <a
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noopener noreferrer"
                className={LINK}
              >
                how Google uses information from sites that use its services
              </a>
              .
            </p>
          ),
        },
        {
          heading: "Your choice",
          body: (
            <>
              <p>
                When you first visit, the banner lets you accept all, reject all or choose by category. We keep your
                choice for {CONSENT_MAX_AGE_DAYS / 30} months, then ask again. If your browser sends a Global Privacy
                Control signal, we treat it as &ldquo;reject all&rdquo;.
              </p>
              <p>
                You can change or withdraw your choice at any time:{" "}
                <CookieSettingsButton className={`${LINK} underline underline-offset-2`} />. You can also block or
                delete cookies in your browser settings; blocking strictly necessary ones may stop parts of the site
                working.
              </p>
            </>
          ),
        },
        {
          heading: "Related policies",
          body: (
            <p>
              For how we handle personal data more broadly, including your rights, see our{" "}
              <Link href="/privacy" className={LINK}>
                Privacy Policy
              </Link>
              . Website use is also subject to our{" "}
              <Link href="/terms" className={LINK}>
                Terms &amp; Conditions
              </Link>
              .
            </p>
          ),
        },
        {
          heading: "Updates",
          body: (
            <p>
              We will update this policy before we change the cookies or tools we use, and ask for your choice again
              when an optional category changes.
            </p>
          ),
        },
      ]}
    />
  );
}
