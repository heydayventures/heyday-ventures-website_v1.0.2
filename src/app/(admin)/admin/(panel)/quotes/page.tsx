import { QuotesInbox, type QuoteLine } from "@/components/admin/QuotesInbox";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = { title: "Quotes · Admin" };

function linesOf(value: unknown): QuoteLine[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((line) => {
    if (!line || typeof line !== "object") return [];
    const sku = "sku" in line && typeof line.sku === "string" ? line.sku : "";
    const name = "name" in line && typeof line.name === "string" ? line.name : "";
    const quantity = "quantity" in line && typeof line.quantity === "number" ? line.quantity : 0;
    if (!sku || !name || quantity < 1) return [];
    return [{ sku, name, quantity }];
  });
}

export default async function AdminQuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  let quotes: Array<{
    id: string;
    name: string;
    email: string;
    company: string | null;
    phone: string | null;
    message: string;
    source: string | null;
    status: "NEW" | "REVIEWED";
    isRead: boolean;
    createdAt: Date;
    lines: unknown;
  }> = [];
  let unavailable = false;

  try {
    quotes = await prisma.bomQuoteRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  } catch {
    unavailable = true;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-2xl font-semibold">Quotes</h1>
      <p className="mt-2 text-sm text-text-muted">Bill-of-materials requests from the product catalog.</p>
      {query.error ? <p className="mt-4 text-sm text-accent">{query.error}</p> : null}
      <div className="mt-6">
        {unavailable ? (
          <p className="text-sm text-text-muted">
            The quote table is not available. Apply the product catalog migration once MySQL is up.
          </p>
        ) : (
          <QuotesInbox
            quotes={quotes.map((quote) => ({
              id: quote.id,
              name: quote.name,
              email: quote.email,
              company: quote.company,
              phone: quote.phone,
              message: quote.message,
              source: quote.source,
              status: quote.status,
              isRead: quote.isRead,
              createdAt: quote.createdAt.toISOString(),
              lines: linesOf(quote.lines),
            }))}
          />
        )}
      </div>
    </div>
  );
}
