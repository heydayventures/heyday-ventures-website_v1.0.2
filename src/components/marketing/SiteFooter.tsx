import type { ReactNode } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BackToTopButton } from "@/components/marketing/BackToTopButton";
import { FooterBrandMark } from "@/components/marketing/FooterBrandMark";
import { InstagramIcon, LinkedInIcon } from "@/components/marketing/SocialIcons";
import { COMPANY } from "@/lib/company";
import "./SiteFooter.css";

const COMPANY_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/careers", label: "Careers" },
  { href: "/news", label: "News" },
  { href: "/knowledge", label: "Knowledge" },
  { href: "/blogs", label: "Blogs" },
] as const;

const SOLUTION_LINKS = [
  {
    href: "/solutions/unified-renewable-solution",
    label: "Unified Renewable Solution",
  },
  { href: "/products/weather-monitoring-station", label: "Weather Sensors" },
  { href: "/products/sky-forecast", label: "Solar Forecasting" },
  { href: "/products/pv-analyzer", label: "PV Analyzer" },
] as const;

const HQ_ADDRESS = COMPANY.address.display;
const HQ_MAPS_URL = COMPANY.mapsUrl;
const SUPPORT_EMAIL = COMPANY.email;
const TOLL_FREE = COMPANY.tollFree.display;
const TOLL_FREE_TEL = COMPANY.tollFree.tel;

function FooterSocial({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="footer-neu-btn inline-flex size-10 items-center justify-center rounded-full text-white/70"
    >
      {children}
    </a>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: readonly { href: string; label: string }[];
}) {
  return (
    <nav aria-label={title}>
      <h2 className="footer-heading">{title}</h2>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="footer-link">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <div className="site-footer-anchor relative mt-auto w-full">
      <footer className="site-footer relative w-full overflow-hidden text-white">
      <div className="site-footer__rule accent-rail" aria-hidden />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 -top-40 size-[32rem] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--palette-accent)_12%,transparent),transparent_65%)]"
      />

      <div className="site-shell relative pt-8 pb-6 sm:pt-10 sm:pb-8">
        {/*
          4 sections: motto · company · solutions · get in touch.
          md: motto + contact on top (wider feel), link cols below.
          lg: motto & contact share larger tracks than company/solutions.
        */}
        <div className="grid gap-7 md:grid-cols-2 md:gap-x-8 md:gap-y-9 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.55fr)_minmax(0,0.65fr)_minmax(0,1.7fr)] lg:gap-8">
          <div className="min-w-0 md:max-w-none">
            <p className="type-kicker text-[11px] text-[var(--ft-accent-hover)]">
              Our technology. Your success.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/60 lg:text-[0.9375rem]">
              At Heyday Ventures, our mission is simple — provide the most
              bankable technology &amp; products for the success of your solar
              business, whether power generation, conversion, or accurate
              measurement.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <FooterSocial
                href={COMPANY.social.instagram}
                label="Heyday Ventures on Instagram"
              >
                <InstagramIcon size={16} />
              </FooterSocial>
              <FooterSocial
                href={COMPANY.social.linkedin}
                label="Heyday Ventures on LinkedIn"
              >
                <LinkedInIcon size={16} />
              </FooterSocial>
            </div>
          </div>

          <div className="min-w-0 md:order-3 lg:order-none">
            <FooterColumn title="Company" links={COMPANY_LINKS} />
          </div>
          <div className="min-w-0 md:order-4 lg:order-none">
            <FooterColumn title="Solutions" links={SOLUTION_LINKS} />
          </div>

          <div className="min-w-0 md:order-2 lg:order-none">
            <div className="footer-contact-panel">
              <h2 className="footer-heading">Get in touch</h2>
              <ul className="mt-3 space-y-3.5">
                <li>
                  <a
                    href={HQ_MAPS_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex gap-3 text-sm leading-relaxed text-white/65 transition-colors hover:text-white"
                  >
                    <span className="footer-neu-btn mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full">
                      <MapPin size={14} />
                    </span>
                    <span>
                      <span className="mb-0.5 block type-kicker text-[10px] text-[var(--ft-accent-hover)]">
                        Headquarters
                      </span>
                      {HQ_ADDRESS}
                    </span>
                  </a>
                </li>
                <li className="flex flex-col gap-3.5 lg:flex-row lg:items-start lg:gap-x-4">
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="group flex min-w-0 items-center gap-3 text-sm text-white/65 transition-colors hover:text-white"
                  >
                    <span className="footer-neu-btn inline-flex size-8 shrink-0 items-center justify-center rounded-full">
                      <Mail size={14} />
                    </span>
                    <span className="min-w-0">
                      <span className="mb-0.5 block type-kicker text-[10px] text-[var(--ft-accent-hover)]">
                        Email
                      </span>
                      <span className="break-all font-medium text-white/85">
                        {SUPPORT_EMAIL}
                      </span>
                    </span>
                  </a>
                  <span
                    aria-hidden
                    className="hidden h-8 w-px shrink-0 self-center bg-white/15 lg:block"
                  />
                  <a
                    href={TOLL_FREE_TEL}
                    className="group flex items-center gap-3 text-sm text-white/65 transition-colors hover:text-white"
                  >
                    <span className="footer-neu-btn inline-flex size-8 shrink-0 items-center justify-center rounded-full">
                      <Phone size={14} />
                    </span>
                    <span>
                      <span className="mb-0.5 block type-kicker text-[10px] text-[var(--ft-accent-hover)]">
                        Toll free
                      </span>
                      <span className="font-medium text-white/85">{TOLL_FREE}</span>
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

        <FooterBrandMark year={year} />
      </footer>
      <BackToTopButton />
    </div>
  );
}
