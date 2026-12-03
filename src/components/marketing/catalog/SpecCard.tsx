"use client";

import Image from "next/image";
import Link from "next/link";
import { productImage } from "@/lib/product-images";
import { AddToBomButton } from "./AddToBomButton";
import { BorderBeam } from "./ui/BorderBeam";
import { MorphingDialog } from "./ui/MorphingDialog";
import { PhotoComingSoon } from "./PhotoComingSoon";

const CONFIRM = /confirm on datasheet/i;

const SPEC_LABELS: Record<string, string> = {
  "ISO 9060 class": "Class",
  "Output interface": "Interface",
  "Measurement range": "Range",
  Accuracy: "Accuracy",
  "Heating / ventilation": "Heating",
  "RS-485": "RS-485",
  "Analog inputs": "Analog",
  Uplink: "Uplink",
  Buffer: "Buffer",
  Deployment: "Deploy",
  Polling: "Polling",
  Scope: "Scope",
  Make: "Make",
  Model: "Model",
  Measurement: "Measure",
  Horizon: "Horizon",
};

type Silhouette =
  | "pyranometer"
  | "dni"
  | "rain"
  | "cell"
  | "probe"
  | "soiling"
  | "logger"
  | "scada"
  | "iv"
  | "sky";

function silhouetteFor(subDiscipline: string, categorySlug: string): Silhouette {
  if (categorySlug === "dataloggers" || subDiscipline === "logger") return "logger";
  if (categorySlug === "software" || subDiscipline === "platform") return "scada";
  if (subDiscipline === "iv-curve") return "iv";
  if (subDiscipline === "forecast") return "sky";
  if (subDiscipline === "dni") return "dni";
  if (subDiscipline === "rain") return "rain";
  if (subDiscipline === "reference-cell") return "cell";
  if (subDiscipline === "module-temp" || subDiscipline === "ambient-temp") return "probe";
  if (subDiscipline === "soiling") return "soiling";
  return "pyranometer";
}

function bayLabel(subDiscipline: string, slug: string) {
  if (subDiscipline === "platform") {
    const platforms: Record<string, string> = {
      "sun-scada": "SCADA",
      cms: "CMS",
      ems: "EMS",
      bess: "BESS",
      "mobile-apps": "Field",
    };
    return platforms[slug] ?? "Software";
  }
  const labels: Record<string, string> = {
    pyranometer: "Pyranometer",
    dni: "DNI",
    rain: "Rain",
    "reference-cell": "Reference",
    "module-temp": "Module temp",
    "ambient-temp": "Ambient",
    soiling: "Soiling",
    logger: "Datalogger",
    "iv-curve": "I-V curve",
    forecast: "Sky",
  };
  return labels[subDiscipline] ?? subDiscipline;
}

function keySpecs(specs: Record<string, string>) {
  return Object.entries(specs)
    .filter(([, value]) => value.trim().length > 0 && !CONFIRM.test(value))
    .slice(0, 2)
    .map(([key, value]) => ({ label: SPEC_LABELS[key] ?? key, value }));
}

export function SpecCard({
  href,
  name,
  sku,
  manufacturer,
  summary,
  badges,
  productId,
  specs,
  isInHouse,
  subDiscipline,
  categorySlug,
  slug,
}: {
  href: string;
  name: string;
  sku: string;
  manufacturer: string;
  summary: string;
  badges: string[];
  productId: string;
  specs: Record<string, string>;
  isInHouse: boolean;
  subDiscipline: string;
  categorySlug: string;
  slug: string;
}) {
  const showSku = sku.trim().toLowerCase() !== name.trim().toLowerCase();
  const shownBadges = badges.slice(0, 2);
  const extraBadges = badges.length - shownBadges.length;
  const specCells = keySpecs(specs);
  const kind = silhouetteFor(subDiscipline, categorySlug);
  const beam = categorySlug === "dataloggers" && isInHouse;
  const specRows = Object.entries(specs).filter(([, value]) => value.trim().length > 0);
  const photo = productImage(slug);

  return (
    <BorderBeam active={beam}>
      <MorphingDialog
        layoutId={`hub-card-${slug}`}
        label={`Quick inspect ${name}`}
        surface={(open, triggerRef) => (
          <article className="hub-card">
            <div className={photo ? "hub-card__bay hub-card__bay--photo" : "hub-card__bay hub-card__bay--soon"}>
              <span className="hub-card__discipline">{bayLabel(subDiscipline, slug)}</span>
              <span className={isInHouse ? "hub-card__origin hub-card__origin--house" : "hub-card__origin"}>
                {isInHouse ? "In-house" : "Partner"}
              </span>
              {photo ? (
                <Image
                  className={photo.fit === "contain" ? "hub-card__photo hub-card__photo--contain" : "hub-card__photo"}
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width ?? 960}
                  height={photo.height ?? 600}
                  style={photo.position ? { objectPosition: photo.position } : undefined}
                  sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
                />
              ) : (
                <PhotoComingSoon>
                  <BayArt kind={kind} />
                </PhotoComingSoon>
              )}
            </div>
            <div className="hub-card__body">
              <p className="hub-card__oem">{manufacturer}</p>
              <h3>{name}</h3>
              {showSku ? <p className="hub-card__sku">{sku}</p> : null}
              <p className="hub-card__summary">{summary}</p>
              {shownBadges.length > 0 ? (
                <ul className="hub-card__badges">
                  {shownBadges.map((badge) => (
                    <li key={badge}>{badge}</li>
                  ))}
                  {extraBadges > 0 ? (
                    <li className="hub-card__more" title={badges.slice(shownBadges.length).join(", ")}>
                      +{extraBadges}
                    </li>
                  ) : null}
                </ul>
              ) : null}
            </div>
            {specCells.length > 0 ? (
              <dl className="hub-card__specs">
                {specCells.map((cell) => (
                  <div key={cell.label}>
                    <dt>{cell.label}</dt>
                    <dd title={cell.value}>{cell.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <div className="hub-card__footer">
              <div className="hub-card__links">
                <Link href={href} className="hub-card__specs-link">
                  View specs <span aria-hidden>→</span>
                </Link>
                <button
                  ref={triggerRef}
                  type="button"
                  className="hub-card__inspect"
                  aria-haspopup="dialog"
                  onClick={open}
                >
                  Quick Inspect
                </button>
              </div>
              <AddToBomButton productId={productId} sku={sku} name={name} />
            </div>
          </article>
        )}
      >
        {(close) => (
          <div className="catalog-inspect__body">
            {photo ? (
              <figure className="catalog-inspect__photo">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width ?? 960}
                  height={photo.height ?? 600}
                  sizes="36rem"
                  className={photo.fit === "contain" ? "catalog-inspect__photo-img--contain" : undefined}
                />
                <figcaption>
                  {photo.credit === "SUN-SCADA" ? "Screen" : "Photo"}: {photo.credit}
                </figcaption>
              </figure>
            ) : null}
            <header className="catalog-inspect__head">
              <div>
                <p className="hub-card__oem">{manufacturer}</p>
                <h2>{name}</h2>
                {showSku ? <p className="hub-card__sku">{sku}</p> : null}
              </div>
              <button type="button" className="catalog-inspect__close" data-inspect-initial onClick={close}>
                Close
              </button>
            </header>
            <p className="hub-card__summary">{summary}</p>
            {badges.length > 0 ? (
              <ul className="hub-card__badges">
                {badges.map((badge) => (
                  <li key={badge}>{badge}</li>
                ))}
              </ul>
            ) : null}
            {specRows.length > 0 ? (
              <dl className="catalog-inspect__specs">
                {specRows.map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <div className="catalog-inspect__actions">
              <Link href={href} className="hub-card__specs-link">
                View specs <span aria-hidden>→</span>
              </Link>
              <AddToBomButton
                productId={productId}
                sku={sku}
                name={name}
                onAdded={close}
              />
            </div>
          </div>
        )}
      </MorphingDialog>
    </BorderBeam>
  );
}

function BayArt({ kind }: { kind: Silhouette }) {
  return (
    <svg className="hub-card__art" viewBox="0 0 160 96" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
      {kind === "pyranometer" ? (
        <>
          <path d="M46 64h68" />
          <path d="M52 64c0-18 12-30 28-30s28 12 28 30" />
          <circle cx="80" cy="50" r="3" />
        </>
      ) : null}
      {kind === "dni" ? (
        <>
          <path d="M38 72 108 34" />
          <path d="M34 66 102 28" />
          <circle cx="112" cy="30" r="8" />
          <path d="M48 78h28" />
        </>
      ) : null}
      {kind === "rain" ? (
        <>
          <path d="M52 28h56L90 52H70Z" />
          <path d="M68 52h24v22H68Z" />
          <path d="M62 74h36" />
        </>
      ) : null}
      {kind === "cell" ? (
        <>
          <path d="M46 62 108 40l14 22-62 22Z" />
          <path d="M62 56l14 22M80 50l14 22M98 44l14 22" />
        </>
      ) : null}
      {kind === "probe" ? (
        <>
          <path d="M80 22v40" />
          <circle cx="80" cy="22" r="6" />
          <path d="M48 64h64v10H48Z" />
        </>
      ) : null}
      {kind === "soiling" ? (
        <>
          <path d="M40 58 96 42l10 16-56 16Z" />
          <path d="M58 66 114 50l10 16-56 16Z" />
        </>
      ) : null}
      {kind === "logger" ? (
        <>
          <path d="M28 70h104" />
          <path d="M44 36h72v28H44Z" />
          <path d="M54 44h8v12H54ZM68 44h8v12H68ZM82 44h8v12H82ZM96 44h8v12H96Z" />
        </>
      ) : null}
      {kind === "scada" ? (
        <>
          <path d="M28 68h104" />
          <path d="M28 58 48 58 58 34 74 72 90 46 104 46 116 58 132 58" />
        </>
      ) : null}
      {kind === "iv" ? (
        <>
          <path d="M36 24v48h96" />
          <path d="M36 32c28 0 48 4 62 18 10 10 22 16 34 18" />
        </>
      ) : null}
      {kind === "sky" ? (
        <>
          <path d="M36 70c8-28 28-42 44-42s36 14 44 42" />
          <path d="M28 70h104" />
          <path d="M78 40c6-8 16-8 20 0 6 0 10 4 10 8H74c0-4 2-8 4-8Z" />
        </>
      ) : null}
    </svg>
  );
}
