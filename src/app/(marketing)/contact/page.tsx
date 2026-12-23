import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/marketing/ContactForm";
import { JsonLd } from "@/components/marketing/JsonLd";
import { InstagramIcon, LinkedInIcon } from "@/components/marketing/SocialIcons";
import { COMPANY } from "@/lib/company";
import type { ContactTopic } from "@/lib/contact-topics";
import { getSiteUrl } from "@/lib/site";
import "@/components/marketing/CompanyPages.css";
import "@/components/marketing/ContactPage.css";

export const metadata: Metadata = buildMetadata({
  title: "Contact Us",
  description:
    "Contact Heyday Ventures for quotes, demos and datasheets: solar weather stations, dataloggers, SUN-SCADA and PV analyzers. Toll free 1800 890 8577.",
  path: "/contact",
});

const NEXT_STEPS = [
  { title: "We read it", body: "Your message goes to the team that handles that topic, not a general inbox." },
  { title: "A specialist replies", body: "An engineer or account manager answers by email, or calls if you left a number." },
  { title: "We scope it together", body: "Sizing, datasheets and a quote, shaped around your site." },
] as const;

/**
 * Product pages link here with ?topic=demo|datasheet&product=<name> to prefill the form;
 * the Exhibitions page uses ?topic=meeting&product=<show name>.
 */
function prefill(topic?: string, product?: string) {
  const name = product?.replace(/[^\w .&()/+-]/g, "").slice(0, 80).trim();
  if (!name) return "";
  if (topic === "demo") return `I'd like a demo of ${name}.\n\nSite type and size: `;
  if (topic === "datasheet") return `Please send the latest datasheet for ${name}.\n\nProject or site: `;
  if (topic === "meeting") return `I'd like to meet the Heyday team at ${name}.\n\nWhat we'd like to discuss: `;
  return `I'm interested in ${name}.\n\n`;
}

function topicFrom(topic?: string): ContactTopic {
  if (topic === "demo" || topic === "datasheet" || topic === "support" || topic === "partnership") return topic;
  if (topic === "meeting") return "other";
  return "quote";
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; product?: string }>;
}) {
  const { topic, product } = await searchParams;
  const site = getSiteUrl();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: `${site}/contact`,
          name: "Contact Heyday Ventures",
          mainEntity: {
            "@type": "Organization",
            name: COMPANY.name,
            url: site,
            email: COMPANY.email,
            address: {
              "@type": "PostalAddress",
              streetAddress: COMPANY.address.street,
              addressLocality: COMPANY.address.locality,
              addressRegion: COMPANY.address.region,
              postalCode: COMPANY.address.postalCode,
              addressCountry: COMPANY.address.country,
            },
            contactPoint: [
              {
                "@type": "ContactPoint",
                contactType: "sales",
                telephone: COMPANY.tollFree.e164,
                email: COMPANY.email,
                areaServed: "IN",
              },
              {
                "@type": "ContactPoint",
                contactType: "technical support",
                telephone: COMPANY.tollFree.e164,
                email: COMPANY.email,
                areaServed: "IN",
              },
            ],
            sameAs: [COMPANY.social.linkedin, COMPANY.social.instagram],
          },
        }}
      />

      <section className="co-hero site-shell ct-hero" aria-labelledby="contact-title">
        <p className="co-kicker">Contact us</p>
        <h1 id="contact-title" className="co-title">
          Tell us about your site
        </h1>
        <p className="co-lede">
          Quotes, demos, datasheets or help with a system already in the field. Send a message or call, and the right
          engineer will pick it up.
        </p>
        <p className="ct-quick">
          Prefer to talk? Call <a href={COMPANY.tollFree.tel}>{COMPANY.tollFree.display}</a> (toll free) or email{" "}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
        </p>
      </section>

      <section className="site-shell ct-layout" aria-label="Ways to reach us">
        <div className="ct-form-card">
          <ContactForm initialMessage={prefill(topic, product)} initialTopic={topicFrom(topic)} />
        </div>

        <aside className="ct-aside">
          <ul className="ct-channels">
            <li>
              <a href={COMPANY.tollFree.tel} className="ct-channel">
                <span className="co-icon" aria-hidden>
                  <Phone size={18} />
                </span>
                <span className="ct-channel__text">
                  <small>Call toll free</small>
                  <strong>{COMPANY.tollFree.display}</strong>
                  <span>Sales and technical support</span>
                </span>
                <ArrowUpRight size={16} className="ct-channel__go" aria-hidden />
              </a>
            </li>
            <li>
              <a href={`mailto:${COMPANY.email}`} className="ct-channel">
                <span className="co-icon" aria-hidden>
                  <Mail size={18} />
                </span>
                <span className="ct-channel__text">
                  <small>Email</small>
                  <strong>{COMPANY.email}</strong>
                  <span>Send drawings, point lists or photos</span>
                </span>
                <ArrowUpRight size={16} className="ct-channel__go" aria-hidden />
              </a>
            </li>
            <li>
              <a href={COMPANY.mapsUrl} target="_blank" rel="noopener noreferrer" className="ct-channel">
                <span className="co-icon" aria-hidden>
                  <MapPin size={18} />
                </span>
                <span className="ct-channel__text">
                  <small>Head office</small>
                  <strong>{COMPANY.address.short}</strong>
                  <span>{COMPANY.address.display}</span>
                </span>
                <ArrowUpRight size={16} className="ct-channel__go" aria-hidden />
                <span className="sr-only">(opens Google Maps in a new tab)</span>
              </a>
            </li>
          </ul>

          <div className="ct-next">
            <p className="co-kicker">What happens next</p>
            <ol>
              {NEXT_STEPS.map((step, index) => (
                <li key={step.title}>
                  <span aria-hidden>{index + 1}</span>
                  <div>
                    <strong>{step.title}</strong>
                    <p>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="ct-social">
            <span>Follow us</span>
            <a href={COMPANY.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="Heyday Ventures on LinkedIn">
              <LinkedInIcon size={16} />
            </a>
            <a href={COMPANY.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Heyday Ventures on Instagram">
              <InstagramIcon size={16} />
            </a>
          </div>
        </aside>
      </section>
    </>
  );
}
