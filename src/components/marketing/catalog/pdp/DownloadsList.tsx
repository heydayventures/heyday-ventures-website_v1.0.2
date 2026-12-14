"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ClipboardCopy, FileDown, FileText, Mail } from "lucide-react";

/**
 * Downloads as file cards, in the same card language as the rest of the page:
 * the datasheet (download, or request where the PDF isn't published) and the
 * spec sheet as tab-separated text for tenders.
 */
export function DownloadsList({
  name,
  manufacturer,
  datasheetUrl,
  tsv,
  specCount,
}: {
  name: string;
  manufacturer: string;
  datasheetUrl: string | null;
  tsv: string;
  specCount: number;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(tsv);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <ul className="pdp-files">
      <li className="pdp-file">
        <span className="pdp-file__type" aria-hidden>
          <FileText size={20} strokeWidth={1.8} />
          <em>PDF</em>
        </span>
        <div className="pdp-file__text">
          <strong>{name} datasheet</strong>
          <span>
            {datasheetUrl ? `Published by ${manufacturer}` : `${manufacturer} datasheet, sent by our team`}
          </span>
        </div>
        {datasheetUrl ? (
          <a className="pdp-file__action" href={datasheetUrl} target="_blank" rel="noopener" download>
            <FileDown size={15} aria-hidden />
            Download
          </a>
        ) : (
          <Link
            className="pdp-file__action"
            href={`/contact?topic=datasheet&product=${encodeURIComponent(name)}`}
          >
            <Mail size={15} aria-hidden />
            Request
          </Link>
        )}
      </li>
      <li className="pdp-file">
        <span className="pdp-file__type" aria-hidden>
          <ClipboardCopy size={20} strokeWidth={1.8} />
          <em>TSV</em>
        </span>
        <div className="pdp-file__text">
          <strong>Spec sheet for tenders</strong>
          <span>
            {specCount} published {specCount === 1 ? "figure" : "figures"}, pastes as two columns into Excel or Word
          </span>
        </div>
        <button type="button" className="pdp-file__action" onClick={copy}>
          {copied ? <Check size={15} aria-hidden /> : <ClipboardCopy size={15} aria-hidden />}
          {copied ? "Copied" : "Copy"}
        </button>
        <span className="sr-only" role="status">
          {copied ? "Spec sheet copied." : ""}
        </span>
      </li>
    </ul>
  );
}
