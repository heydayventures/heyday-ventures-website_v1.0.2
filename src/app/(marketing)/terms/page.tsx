import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { LegalDoc } from "@/components/marketing/LegalDoc";

export const metadata: Metadata = buildMetadata({
  title: "Terms of Service",
  description:
    "Terms governing use of the Heyday Ventures website and related online materials.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalDoc
      title="Terms of Service"
      description="The conditions that apply when you browse or use the Heyday Ventures website."
      sections={[
        {
          heading: "Agreement",
          body: (
            <p>
              By accessing heydayventures websites and online materials, you
              agree to these Terms of Service. If you do not agree, please do
              not use the site.
            </p>
          ),
        },
        {
          heading: "Informational use",
          body: (
            <p>
              Content on this website is provided for general information about
              Heyday Ventures products and services. It does not constitute a
              binding offer, engineering specification, or professional advice
              unless we expressly agree otherwise in a signed contract.
            </p>
          ),
        },
        {
          heading: "Accounts & submissions",
          body: (
            <p>
              If you submit a contact form or other enquiry, you confirm that
              the information is accurate and that you are authorised to provide
              it. You must not misuse the site, attempt unauthorised access, or
              interfere with its operation.
            </p>
          ),
        },
        {
          heading: "Intellectual property",
          body: (
            <p>
              Site text, branding, logos, and materials are owned by Heyday
              Ventures or our licensors. You may not copy, modify, distribute,
              or commercially exploit them without prior written permission,
              except for personal, non-commercial viewing of the site.
            </p>
          ),
        },
        {
          heading: "Third-party links",
          body: (
            <p>
              The site may link to third-party sites (for example social
              profiles). We are not responsible for their content, policies, or
              practices.
            </p>
          ),
        },
        {
          heading: "Disclaimer",
          body: (
            <p>
              The website is provided “as is” and “as available”. To the fullest
              extent permitted by law, we disclaim warranties of accuracy,
              merchantability, fitness for a particular purpose, and
              non-infringement regarding site content.
            </p>
          ),
        },
        {
          heading: "Limitation of liability",
          body: (
            <p>
              To the fullest extent permitted by law, Heyday Ventures is not
              liable for indirect, incidental, special, consequential, or
              punitive damages arising from use of the website. Product
              warranties and project liability are governed by separate
              commercial agreements.
            </p>
          ),
        },
        {
          heading: "Governing law",
          body: (
            <p>
              These terms are governed by the laws of India. Courts in Gautam
              Buddha Nagar / Noida, Uttar Pradesh shall have exclusive
              jurisdiction, subject to mandatory consumer protections that may
              apply.
            </p>
          ),
        },
        {
          heading: "Changes",
          body: (
            <p>
              We may revise these terms periodically. Continued use of the site
              after changes constitutes acceptance of the updated terms.
            </p>
          ),
        },
      ]}
    />
  );
}
