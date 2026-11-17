import type { Metadata } from "next";
import { LegalDoc } from "@/components/marketing/LegalDoc";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Heyday Ventures collects, uses, and protects personal information on our website and services.",
};

export default function PrivacyPage() {
  return (
    <LegalDoc
      title="Privacy Policy"
      description="How we handle personal information when you use Heyday Ventures websites and related services."
      updated="13 March 2026"
      sections={[
        {
          heading: "Who we are",
          body: (
            <>
              <p>
                Heyday Ventures (“we”, “us”) provides solar operations
                technology including weather sensing, datalogging, analytics,
                forecasting, and related software. Our corporate headquarters
                is at 31/25 - 31/30 | 33rd Floor, Gold Tower, Wave One, Noida,
                Gautam Buddha Nagar, Uttar Pradesh - 201301 | India.
              </p>
            </>
          ),
        },
        {
          heading: "Information we collect",
          body: (
            <>
              <p>We may collect:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Contact details you submit (name, email, company, message)
                  through forms on this site
                </li>
                <li>
                  Technical data such as browser type, device, approximate
                  location derived from IP, and pages visited
                </li>
                <li>
                  Cookie and similar technology data as described in our Cookie
                  Policy
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: "How we use information",
          body: (
            <>
              <p>We use personal information to:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>Respond to enquiries and provide requested information</li>
                <li>Operate, secure, and improve our website</li>
                <li>Understand aggregate usage and product interest</li>
                <li>Comply with legal obligations</li>
              </ul>
              <p>
                We do not sell personal information. We do not use contact-form
                submissions for unrelated marketing without a lawful basis or
                your consent where required.
              </p>
            </>
          ),
        },
        {
          heading: "Sharing",
          body: (
            <p>
              We may share information with trusted service providers who help
              us host the site, process forms, or secure systems — only as
              needed to perform those services. We may also disclose information
              if required by law or to protect rights, safety, and security.
            </p>
          ),
        },
        {
          heading: "Retention & security",
          body: (
            <p>
              We retain information only as long as needed for the purposes
              above or as required by law. We apply reasonable technical and
              organisational measures to protect data, but no method of
              transmission or storage is completely secure.
            </p>
          ),
        },
        {
          heading: "Your choices",
          body: (
            <p>
              Depending on applicable law, you may request access, correction,
              deletion, or restriction of personal information we hold about
              you. Contact{" "}
              <a
                href="mailto:support@heydayventures.co.in"
                className="font-medium text-accent hover:brightness-110"
              >
                support@heydayventures.co.in
              </a>{" "}
              to make a request.
            </p>
          ),
        },
        {
          heading: "Updates",
          body: (
            <p>
              We may update this policy from time to time. The “Last updated”
              date at the top of this page will change when we do. Continued use
              of the site after updates means you acknowledge the revised
              policy.
            </p>
          ),
        },
      ]}
    />
  );
}
