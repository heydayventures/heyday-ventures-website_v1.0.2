import type { Metadata } from "next";
import Link from "next/link";
import { LegalDoc } from "@/components/marketing/LegalDoc";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "How Heyday Ventures uses cookies and similar technologies on our website.",
};

export default function CookiesPage() {
  return (
    <LegalDoc
      title="Cookie Policy"
      description="How cookies and similar technologies help us run and improve this website."
      updated="13 March 2026"
      sections={[
        {
          heading: "What are cookies?",
          body: (
            <p>
              Cookies are small text files stored on your device when you visit
              a website. Similar technologies include local storage and pixels.
              They help sites remember preferences, keep sessions secure, and
              understand how pages are used.
            </p>
          ),
        },
        {
          heading: "How we use cookies",
          body: (
            <>
              <p>We may use:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  <strong className="font-medium text-text">Essential</strong> —
                  required for core functions such as security, load balancing,
                  and remembering theme preference
                </li>
                <li>
                  <strong className="font-medium text-text">
                    Functional
                  </strong>{" "}
                  — remember choices like dismissed announcements where
                  applicable
                </li>
                <li>
                  <strong className="font-medium text-text">Analytics</strong> —
                  understand aggregate traffic and improve content (only if
                  enabled on this site)
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: "Managing cookies",
          body: (
            <p>
              You can control cookies through your browser settings (block,
              delete, or alert on new cookies). Blocking essential cookies may
              affect site functionality. Where a consent banner is shown, you
              can also adjust non-essential preferences there.
            </p>
          ),
        },
        {
          heading: "Related policies",
          body: (
            <p>
              For how we handle personal data more broadly, see our{" "}
              <Link
                href="/privacy"
                className="font-medium text-accent hover:brightness-110"
              >
                Privacy Policy
              </Link>
              . Website use is also subject to our{" "}
              <Link
                href="/terms"
                className="font-medium text-accent hover:brightness-110"
              >
                Terms of Service
              </Link>
              .
            </p>
          ),
        },
        {
          heading: "Updates",
          body: (
            <p>
              We may update this Cookie Policy as our practices or technologies
              change. The “Last updated” date reflects the latest revision.
            </p>
          ),
        },
      ]}
    />
  );
}
