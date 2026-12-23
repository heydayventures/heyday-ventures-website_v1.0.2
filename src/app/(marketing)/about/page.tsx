import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  LifeBuoy,
  MapPinned,
  MessagesSquare,
  Phone,
  ReceiptText,
  ShieldCheck,
  UserRound,
  Wrench,
} from "lucide-react";
import { JsonLd } from "@/components/marketing/JsonLd";
import { Reveal } from "@/components/motion/Reveal";
import {
  ABOUT_APPROACH,
  ABOUT_CREDENTIALS,
  ABOUT_HERO,
  ABOUT_LEADERS,
  ABOUT_MISSION,
  ABOUT_PARTNERS,
  ABOUT_SUPPORT,
  ABOUT_VALUES,
  ABOUT_VISION,
  type AboutValueIcon,
} from "@/lib/about";
import { COMPANY } from "@/lib/company";
import { metadataForPageSlug } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site";
import "@/components/marketing/CompanyPages.css";
import "@/components/marketing/AboutPage.css";

export async function generateMetadata(): Promise<Metadata> {
  return metadataForPageSlug("about", {
    title: "About Us",
    description:
      "Heyday Ventures, Noida: solar PV product specialist and authorised distributor for Kipp & Zonen, Lufft and Red Lion, and maker of Heysense sensors.",
    path: "/about",
  });
}

const SUPPORT_ICON = { authorised: ShieldCheck, technical: Wrench, service: LifeBuoy, contact: UserRound } as const;

const VALUE_ICON: Record<AboutValueIcon, typeof MapPinned> = {
  local: MapPinned,
  original: BadgeCheck,
  engage: MessagesSquare,
  pricing: ReceiptText,
};

export default function AboutPage() {
  const site = getSiteUrl();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          url: `${site}/about`,
          name: "About Heyday Ventures",
          mainEntity: {
            "@type": "Organization",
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
            sameAs: [COMPANY.social.linkedin, COMPANY.social.instagram],
            employee: ABOUT_LEADERS.map((leader) => ({
              "@type": "Person",
              name: leader.name,
              jobTitle: leader.role,
              image: `${site}${leader.photo}`,
            })),
          },
        }}
      />

      {/* Hero */}
      <section className="co-hero site-shell" aria-labelledby="about-title">
        <div className="ab-hero">
          <div className="ab-hero__copy">
            <p className="co-kicker">{ABOUT_HERO.kicker}</p>
            <h1 id="about-title" className="co-title">
              {ABOUT_HERO.title}
            </h1>
            <p className="co-lede">{ABOUT_HERO.lede}</p>
            <div className="co-actions">
              <Link href="/products" className="co-btn co-btn--primary">
                Explore products <ArrowRight size={16} aria-hidden />
              </Link>
              <Link href="/contact" className="co-btn">
                Talk to us
              </Link>
            </div>
          </div>
          <figure className="ab-hero__media">
            <Image
              src="/products/heyday-wms-station-wide.webp"
              alt="Heyday weather monitoring station: pyranometers and wind sensors on the cross-arm, a temperature radiation shield, a solar panel and the Heyday data logger enclosure"
              fill
              priority
              sizes="(min-width: 1024px) 44vw, 100vw"
            />
            <figcaption className="ab-hero__badge">
              <span className="ab-hero__badge-kicker">Turnkey weather stations</span>
              <span>Specified, supplied and supported by our engineers, from the mast to the SCADA screen.</span>
            </figcaption>
          </figure>
        </div>

        <ul className="ab-creds" aria-label="Heyday Ventures in brief">
          {ABOUT_CREDENTIALS.map((item) => (
            <li key={item.id}>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Approach */}
      <section className="co-section" aria-labelledby="about-approach">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">{ABOUT_APPROACH.kicker}</p>
              <h2 id="about-approach" className="co-h2">
                {ABOUT_APPROACH.title}
              </h2>
              <p className="co-sublede">{ABOUT_APPROACH.lede}</p>
            </header>
          </Reveal>
          <ol className="co-steps">
            {ABOUT_APPROACH.steps.map((step, index) => (
              <li key={step.id} className="co-step">
                <span className="co-step__node" aria-hidden>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
          <div className="ab-lines">
            <span className="ab-lines__label">What we supply</span>
            <ul>
              {ABOUT_APPROACH.lines.map((line) => (
                <li key={line.href}>
                  <Link href={line.href}>
                    {line.label}
                    <ArrowRight size={13} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Vision & mission */}
      <section className="co-section co-section--tint" aria-labelledby="about-vision">
        <div className="site-shell">
          <Reveal>
            <div className="ab-vision">
              <p className="co-kicker">Our vision</p>
              <h2 id="about-vision" className="ab-vision__quote">
                {ABOUT_VISION}
              </h2>
            </div>
          </Reveal>
          <div className="ab-mission">
            <p className="co-kicker">Our mission</p>
            <ul>
              {ABOUT_MISSION.map((item) => (
                <li key={item.id} className="ab-mission__item">
                  <h3>{item.verb}</h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="co-section" aria-labelledby="about-values">
        <div className="site-shell ab-split">
          <Reveal>
            <header className="co-head ab-split__head">
              <p className="co-kicker">Our values</p>
              <h2 id="about-values" className="co-h2">
                How we behave when nobody is checking
              </h2>
              <p className="co-sublede">
                Four habits we hold ourselves to with every distributor, EPC and plant operator.
              </p>
            </header>
          </Reveal>
          <ul className="ab-values">
            {ABOUT_VALUES.map((value) => {
              const Icon = VALUE_ICON[value.icon];
              return (
                <li key={value.id} className="co-card ab-value">
                  <span className="co-icon" aria-hidden>
                    <Icon size={20} />
                  </span>
                  <h3>{value.title}</h3>
                  <p>{value.body}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Partners */}
      <section className="co-section co-section--tint" aria-labelledby="about-partners">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">Our manufacturers</p>
              <h2 id="about-partners" className="co-h2">
                Genuine products, straight from the makers
              </h2>
              <p className="co-sublede">
                We buy directly from manufacturers and are authorised to sell and support their products.
              </p>
            </header>
          </Reveal>
          <ul className="ab-partners">
            {ABOUT_PARTNERS.map((partner) => {
              const body = (
                <>
                  <span className="ab-partner__name">{partner.name}</span>
                  <span className="ab-partner__supplies">{partner.supplies}</span>
                  {"href" in partner ? <ArrowRight size={15} className="ab-partner__go" aria-hidden /> : null}
                </>
              );
              return (
                <li key={partner.id}>
                  {"href" in partner ? (
                    <Link href={partner.href} className="ab-partner ab-partner--link">
                      {body}
                    </Link>
                  ) : (
                    <div className="ab-partner">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Leadership */}
      <section className="co-section" aria-labelledby="about-team">
        <div className="site-shell">
          <Reveal>
            <header className="co-head">
              <p className="co-kicker">Leadership</p>
              <h2 id="about-team" className="co-h2">
                Led by people who have built in the field
              </h2>
              <p className="co-sublede">
                Decades across PV, EPC projects and SCADA automation, and close to every account we run.
              </p>
            </header>
          </Reveal>
          <ul className="ab-leaders">
            {ABOUT_LEADERS.map((leader) => (
              <li key={leader.id} className="co-card ab-leader">
                <div className="ab-leader__top">
                  <div className="ab-leader__photo">
                    <Image
                      src={leader.photo}
                      alt={`Portrait of ${leader.name}, ${leader.role}`}
                      fill
                      sizes="112px"
                    />
                  </div>
                  <div className="ab-leader__id">
                    <h3>{leader.name}</h3>
                    <p className="ab-leader__role">{leader.role}</p>
                  </div>
                </div>
                <p className="ab-leader__bio">{leader.bio}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Support promise + close */}
      <section className="co-section co-section--tint co-section--last" aria-labelledby="about-support">
        <div className="site-shell">
          <div className="ab-close">
            <div className="ab-close__copy">
              <p className="co-kicker">Working with us</p>
              <h2 id="about-support" className="co-h2">
                Support that stays after the sale
              </h2>
              <ul className="ab-support">
                {ABOUT_SUPPORT.map((item) => {
                  const Icon = SUPPORT_ICON[item.id];
                  return (
                    <li key={item.id}>
                      <Icon size={18} aria-hidden />
                      <div>
                        <h3>{item.title}</h3>
                        <p>{item.body}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <aside className="ab-close__card" aria-label="Contact Heyday Ventures">
              <p className="ab-close__title">Planning a site or replacing a sensor?</p>
              <p className="ab-close__body">Tell us about the project and we will put the right engineer on it.</p>
              <Link href="/contact" className="co-btn co-btn--primary co-btn--block">
                Start a conversation <ArrowRight size={16} aria-hidden />
              </Link>
              <a href={COMPANY.tollFree.tel} className="ab-close__line">
                <Phone size={16} aria-hidden />
                <span>
                  <small>Toll free</small>
                  {COMPANY.tollFree.display}
                </span>
              </a>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
