import { setQuoteReview } from "@/app/(admin)/admin/(panel)/quotes/actions";

export type QuoteLine = {
  sku: string;
  name: string;
  quantity: number;
};

export type QuoteRow = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  message: string;
  source: string | null;
  status: "NEW" | "REVIEWED";
  isRead: boolean;
  createdAt: string;
  lines: QuoteLine[];
};

export function QuotesInbox({ quotes }: { quotes: QuoteRow[] }) {
  if (quotes.length === 0) {
    return <p className="text-sm text-text-muted">No quote requests yet.</p>;
  }

  return (
    <ul className="space-y-3">
      {quotes.map((quote) => (
        <li key={quote.id} className="rounded-lg border border-border bg-surface/70 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-medium text-text">
                {quote.name}{" "}
                <span className="text-sm font-normal text-text-muted">&lt;{quote.email}&gt;</span>
                <span className="ml-2 text-xs text-accent">{quote.status}</span>
                {!quote.isRead ? <span className="ml-2 text-xs text-accent">UNREAD</span> : null}
              </p>
              {quote.company || quote.phone ? (
                <p className="text-xs text-text-muted">
                  {[quote.company, quote.phone].filter(Boolean).join(" · ")}
                </p>
              ) : null}
              <ul className="mt-2 space-y-1 text-sm text-text">
                {quote.lines.map((line) => (
                  <li key={`${quote.id}-${line.sku}`}>
                    {line.quantity} × {line.name}{" "}
                    <span className="font-mono text-xs text-accent">{line.sku}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 whitespace-pre-wrap text-sm text-text">{quote.message}</p>
              <p className="mt-2 text-xs text-text-muted">
                {new Date(quote.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                {quote.source ? ` · ${quote.source}` : ""}
              </p>
            </div>
            <div className="flex flex-col items-start gap-2">
              <form action={setQuoteReview}>
                <input type="hidden" name="id" value={quote.id} />
                <input type="hidden" name="isRead" value={quote.isRead ? "0" : "1"} />
                <button type="submit" className="text-sm text-accent">
                  Mark {quote.isRead ? "unread" : "read"}
                </button>
              </form>
              <form action={setQuoteReview}>
                <input type="hidden" name="id" value={quote.id} />
                <input type="hidden" name="status" value={quote.status === "REVIEWED" ? "NEW" : "REVIEWED"} />
                <button type="submit" className="text-sm text-accent">
                  {quote.status === "REVIEWED" ? "Mark new" : "Mark reviewed"}
                </button>
              </form>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
