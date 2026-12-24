import Link from "next/link";
import { FileDown, FileQuestion } from "lucide-react";
import { AddToBomButton } from "../AddToBomButton";
import { datasheetSizeLabel } from "@/lib/datasheets";

type Props = {
  slug: string;
  sku: string;
  name: string;
  datasheetUrl: string | null;
};

/** Datasheet download, or an explicit request where the PDF isn't published. */
export function DatasheetAction({ name, datasheetUrl, compact = false }: Omit<Props, "slug" | "sku"> & { compact?: boolean }) {
  if (datasheetUrl) {
    const size = datasheetSizeLabel(datasheetUrl);
    return (
      <a
        className="pdp-btn"
        href={datasheetUrl}
        target="_blank"
        rel="noopener"
        download
        aria-label={`Download ${name} datasheet${size ? ` (${size})` : ""}`}
      >
        <FileDown size={16} aria-hidden />
        {compact ? "Datasheet" : "Download datasheet"}
        {size && !compact ? <span className="pdp-btn__meta">{size}</span> : null}
      </a>
    );
  }
  return (
    <Link className="pdp-btn" href={`/contact?topic=datasheet&product=${encodeURIComponent(name)}`}>
      <FileQuestion size={16} aria-hidden />
      {compact ? "Datasheet" : "Request datasheet"}
    </Link>
  );
}

/** Hero buttons: add to the quote list, and the datasheet. */
export function ProductActions({ slug, sku, name, datasheetUrl }: Props) {
  return (
    <div className="pdp-actions">
      <AddToBomButton productId={slug} sku={sku} name={name} variant="primary" />
      <DatasheetAction name={name} datasheetUrl={datasheetUrl} />
    </div>
  );
}

/**
 * The same two actions pinned to the bottom edge on phones. It is the only
 * fixed element there: the compare tray is inline below md and the
 * announcement pill hides on detail pages.
 */
export function MobileActionBar({ slug, sku, name, datasheetUrl }: Props) {
  return (
    <div className="pdp-mobilebar" role="region" aria-label={`${name} actions`}>
      <AddToBomButton productId={slug} sku={sku} name={name} variant="primary" />
      <DatasheetAction name={name} datasheetUrl={datasheetUrl} compact />
    </div>
  );
}
