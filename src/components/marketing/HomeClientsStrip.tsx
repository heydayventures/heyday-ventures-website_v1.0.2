import {
  Activity,
  BadgeCheck,
  Cpu,
  Handshake,
  Landmark,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import {
  HOME_CERTIFICATIONS,
  type CertificationIcon,
} from "@/lib/home-impact";
import { HomeClientsWall } from "@/components/marketing/HomeClientsWall";
import { cn } from "@/lib/utils";
import "./HomeImpact.css";

const CERT_ICONS: Record<CertificationIcon, LucideIcon> = {
  monitoring: Activity,
  safety: ShieldCheck,
  bankability: Landmark,
  quality: BadgeCheck,
  oem: Cpu,
  epc: Handshake,
};

function SectionHeading({
  eyebrow,
  title,
  aside,
  as: Heading = "h2",
}: {
  eyebrow: string;
  title: string;
  aside?: string;
  as?: "h2" | "h3";
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          {eyebrow}
        </p>
        <Heading className="mt-2 font-display text-2xl font-semibold tracking-tight text-text sm:text-3xl">
          {title}
        </Heading>
      </div>
      {aside ? (
        <p className="max-w-xs text-sm leading-relaxed text-text-muted">{aside}</p>
      ) : null}
    </div>
  );
}

/** Press & certifications, then clients logo marquee — above the footer. */
export function HomeClientsStrip({ className }: { className?: string }) {
  return (
    <section className={cn("border-t border-border bg-surface", className)}>
      <div className="mx-auto w-full max-w-[min(100%,90rem)] px-[clamp(0.85rem,2.5vw,1.75rem)] py-14 sm:py-16">
        <SectionHeading
          eyebrow="Press & certifications"
          title="Standards, bankability & partners"
          aside="Engineering and delivery aligned to the standards lenders and EPCs ask for."
        />

        <ul className="mt-8 grid gap-px overflow-hidden rounded-[1.25rem] border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {HOME_CERTIFICATIONS.map((item) => {
            const Icon = CERT_ICONS[item.icon];
            return (
              <li
                key={item.id}
                className="flex items-start gap-4 bg-surface p-5 sm:p-6"
              >
                <span className="cert-seal" aria-hidden>
                  <Icon size={20} strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-accent">
                    {item.code}
                  </p>
                  <p className="mt-1 font-display text-base font-semibold tracking-tight text-text">
                    {item.title}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                    {item.blurb}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-14 sm:mt-16">
          <SectionHeading
            as="h3"
            eyebrow="Clients"
            title="Trusted across leading energy operators"
            aside="IPPs, EPCs, utilities and developers running Heyday systems in the field."
          />
          <HomeClientsWall className="mt-8" />
        </div>
      </div>
    </section>
  );
}
