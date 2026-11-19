import type { ReactNode } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "@/components/marketing/BrandLogo";
import "./SiteFooter.css";

const COMPANY_LINKS = [
  { href: "/", label: "Home" },
  { href: "/solutions", label: "Solutions" },
  { href: "/about", label: "About Us" },
  { href: "/industries", label: "Industries" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact Us" },
] as const;

const SOLUTION_LINKS = [
  { href: "/products/sun-scada", label: "SUN-SCADA" },
  { href: "/products/weather-sensors", label: "Weather Sensors" },
  { href: "/products/sky-insight", label: "Sky Forecast" },
  { href: "/products/pv-analyzer", label: "PV Analyzer" },
  { href: "/products/bess", label: "BESS" },
  { href: "/products/energy-management-system", label: "Energy Management" },
] as const;

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/cookies", label: "Cookies" },
] as const;

const HQ_ADDRESS =
  "31/25 - 31/30 | 33rd Floor, Gold Tower, Wave One, Noida, Gautam Buddha Nagar, Uttar Pradesh - 201301 | India";

const HQ_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  "Gold Tower, Wave One, Noida, Gautam Buddha Nagar, Uttar Pradesh 201301, India",
)}`;

const SUPPORT_EMAIL = "support@heydayventures.co.in";
const TOLL_FREE = "1800 890 8577";
const TOLL_FREE_TEL = "tel:18008908577";

function LinkedInIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.24 8.25h4.52V23H.24V8.25zM8.34 8.25h4.33v2.01h.06c.6-1.14 2.07-2.34 4.26-2.34 4.56 0 5.4 3 5.4 6.9V23h-4.52v-6.66c0-1.59-.03-3.63-2.21-3.63-2.21 0-2.55 1.73-2.55 3.52V23H8.34V8.25z" />
    </svg>
  );
}

function InstagramIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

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
      className="footer-neu-btn inline-flex size-10 items-center justify-center rounded-full text-white/70 hover:text-[#e11d48]"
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
      <h2 className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">
        {title}
      </h2>
      <ul className="mt-5 space-y-3">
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
    <footer className="site-footer relative mt-auto overflow-hidden text-white">
      <div className="site-footer__rule" aria-hidden />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 -top-40 size-[32rem] rounded-full bg-[radial-gradient(circle,rgba(200,16,46,0.12),transparent_65%)]"
      />

      <div className="relative mx-auto w-full max-w-[min(100%,90rem)] px-[clamp(0.85rem,2.5vw,1.75rem)] pt-12 pb-8 sm:pt-14 sm:pb-10">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.75fr_0.9fr_1.15fr] lg:gap-12">
          <div className="max-w-md">
            <BrandLogo onDark className="h-11 w-auto sm:h-12" />
            <p className="mt-3 font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e11d48]">
              Our technology. Your success.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              At Heyday Ventures, our mission is simple — provide the most
              bankable technology &amp; products for the success of your solar
              business, whether power generation, conversion, or accurate
              measurement.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <FooterSocial
                href="https://www.instagram.com/heyday_ventures_heysol_energy/"
                label="Heyday Ventures on Instagram"
              >
                <InstagramIcon size={16} />
              </FooterSocial>
              <FooterSocial
                href="https://in.linkedin.com/company/heyday-ventureswms"
                label="Heyday Ventures on LinkedIn"
              >
                <LinkedInIcon size={16} />
              </FooterSocial>
            </div>
          </div>

          <FooterColumn title="Company" links={COMPANY_LINKS} />
          <FooterColumn title="Solutions" links={SOLUTION_LINKS} />

          <div>
            <h2 className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">
              Get in touch
            </h2>
            <ul className="mt-5 space-y-5">
              <li>
                <a
                  href={HQ_MAPS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex gap-3.5 text-sm leading-relaxed text-white/65 transition-colors hover:text-white"
                >
                  <span className="footer-neu-btn mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[#e11d48]">
                    <MapPin size={15} />
                  </span>
                  <span>
                    <span className="mb-1 block font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e11d48]">
                      Headquarters
                    </span>
                    {HQ_ADDRESS}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={TOLL_FREE_TEL}
                  className="group flex items-center gap-3.5 text-sm text-white/65 transition-colors hover:text-white"
                >
                  <span className="footer-neu-btn inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[#e11d48]">
                    <Phone size={15} />
                  </span>
                  <span>
                    <span className="mb-0.5 block font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e11d48]">
                      Toll free
                    </span>
                    <span className="font-medium text-white/85">{TOLL_FREE}</span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="group flex items-center gap-3.5 text-sm text-white/65 transition-colors hover:text-white"
                >
                  <span className="footer-neu-btn inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[#e11d48]">
                    <Mail size={15} />
                  </span>
                  <span className="min-w-0 break-all">{SUPPORT_EMAIL}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/[0.06] pt-6 md:flex-row md:items-center md:justify-between">
          <p className="text-xs text-white/45">
            © {year} Heyday Ventures. All rights reserved.
          </p>
          <nav aria-label="Legal">
            <ul className="footer-neu-inset flex flex-wrap items-center gap-1 rounded-full p-1 text-xs">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block rounded-full px-3 py-1.5 text-white/55 transition-colors hover:bg-white/[0.04] hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
