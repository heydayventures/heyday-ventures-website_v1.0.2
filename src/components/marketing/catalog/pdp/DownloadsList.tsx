import Link from "next/link";
import { FileDown, FileText, Mail } from "lucide-react";

/**
 * Downloads as file cards, in the same card language as the rest of the page:
 * the datasheet (download, or request where the PDF isn't published).
 */
export function DownloadsList({
  name,
  manufacturer,
  datasheetUrl,
}: {
  name: string;
  manufacturer: string;
  datasheetUrl: string | null;
}) {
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
    </ul>
  );
}
