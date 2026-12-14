"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Drawer } from "vaul";
import { catalogProductHref, findCatalogProduct } from "@/lib/catalog";
import { useBom } from "./BomProvider";
// The drawer can open on any marketing page, not only in the catalog.
import "./Catalog.css";

/** Left on desktop, next to the quote tab that opens it; a bottom sheet on phones. */
type DrawerDirection = "left" | "bottom";

const MIN_NOTE = 12;

/** A line's name links to its product page when the product is in the catalog. */
function LineLink({
  productId,
  name,
  onNavigate,
}: {
  productId: string;
  name: string;
  onNavigate: () => void;
}) {
  const product = findCatalogProduct(productId);
  if (!product) return <>{name}</>;
  return (
    <Link href={catalogProductHref(product)} onClick={onNavigate} className="catalog-drawer__line-link">
      {name}
    </Link>
  );
}

/**
 * Quantity field with a local draft so clearing the input does not drop the
 * line. The committed value is always clamped to 1–999 by the provider.
 */
function QtyField({
  productId,
  name,
  quantity,
  onCommit,
}: {
  productId: string;
  name: string;
  quantity: number;
  onCommit: (quantity: number) => void;
}) {
  const [draft, setDraft] = useState(String(quantity));

  useEffect(() => {
    setDraft(String(quantity));
  }, [quantity]);

  function commit(raw: string) {
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isFinite(parsed)) {
      setDraft(String(quantity));
      return;
    }
    onCommit(parsed);
  }

  return (
    <div className="catalog-drawer__qty">
      <button
        type="button"
        className="catalog-drawer__step"
        onClick={() => onCommit(quantity - 1)}
        disabled={quantity <= 1}
        aria-label={`Decrease quantity of ${name}`}
      >
        <span aria-hidden>−</span>
      </button>
      <input
        id={`qty-${productId}`}
        className="catalog-drawer__qty-input"
        type="number"
        inputMode="numeric"
        min={1}
        max={999}
        step={1}
        value={draft}
        aria-label={`Quantity of ${name}`}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={(event) => commit(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit(event.currentTarget.value);
          }
        }}
      />
      <button
        type="button"
        className="catalog-drawer__step"
        onClick={() => onCommit(quantity + 1)}
        disabled={quantity >= 999}
        aria-label={`Increase quantity of ${name}`}
      >
        <span aria-hidden>+</span>
      </button>
    </div>
  );
}

export function BomDrawer() {
  const { lines, open, setOpen, setQuantity, remove, clear, totalUnits } = useBom();
  const [direction, setDirection] = useState<DrawerDirection | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [sentCount, setSentCount] = useState(0);
  const doneRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const apply = () => setDirection(media.matches ? "left" : "bottom");
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  // Move focus to the confirmation so the outcome is announced, not just painted.
  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  // Reopening the drawer after a send starts a fresh request.
  useEffect(() => {
    if (!open) return;
    setError(null);
  }, [open]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(form.get("name") ?? ""),
          email: String(form.get("email") ?? ""),
          company: String(form.get("company") ?? ""),
          phone: String(form.get("phone") ?? ""),
          message: String(form.get("message") ?? ""),
          source: "/products",
          lines,
        }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(data?.error ?? "Unable to send the request.");
        return;
      }
      setSentCount(lines.length);
      setSent(true);
      formEl.reset();
      // The request is logged server-side; keeping the lines invites a double send.
      clear();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const hasLines = lines.length > 0;

  return (
    <Drawer.Root
      open={open}
      onOpenChange={setOpen}
      shouldScaleBackground={false}
      {...(direction ? { direction } : {})}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="catalog-drawer__overlay" />
        {/*
          Layout: fixed header, scrolling middle, fixed footer.
          The Content element itself must NOT be the scroll container: vaul
          hangs a 200%-tall ::after below bottom drawers (to cover overshoot
          while dragging), and an overflow:auto Content turns that into
          ~2x of blank scrollable space under the form.
        */}
        <Drawer.Content className="catalog-drawer catalog-drawer__panel">
          {direction === "bottom" ? <Drawer.Handle className="catalog-drawer__handle" /> : null}
          <header className="catalog-drawer__head">
            <div className="catalog-drawer__heading">
              <Drawer.Title>Quote list</Drawer.Title>
              {hasLines ? (
                <p className="catalog-drawer__count">
                  {lines.length} {lines.length === 1 ? "line" : "lines"} · {totalUnits}{" "}
                  {totalUnits === 1 ? "unit" : "units"}
                </p>
              ) : null}
            </div>
            <Drawer.Close className="catalog-drawer__close">Close</Drawer.Close>
          </header>
          <Drawer.Description className="sr-only">
            Review selected products, set quantities, and request a quote.
          </Drawer.Description>

          <div className="catalog-drawer__scroll" data-vaul-no-drag>
            {sent ? (
              <div className="catalog-drawer__done" role="status">
                <p className="catalog-drawer__done-title">Quote request sent</p>
                <p className="catalog-drawer__done-body">
                  We have your {sentCount === 1 ? "line item" : `${sentCount} line items`} and will
                  reply by email. Your list has been cleared so the next request starts fresh.
                </p>
                <div className="catalog-drawer__done-actions">
                  <button
                    ref={doneRef}
                    type="button"
                    className="catalog-drawer__submit"
                    onClick={() => {
                      setSent(false);
                      setOpen(false);
                    }}
                  >
                    Back to catalog
                  </button>
                  <button
                    type="button"
                    className="catalog-drawer__ghost"
                    onClick={() => setSent(false)}
                  >
                    Start another request
                  </button>
                </div>
              </div>
            ) : (
              <>
                {hasLines ? (
                  <section className="catalog-drawer__section" aria-label="Selected products">
                    <ul className="catalog-drawer__lines">
                      {lines.map((line) => (
                        <li key={line.productId}>
                          <div className="catalog-drawer__line-id">
                            <p className="catalog-drawer__sku">{line.sku}</p>
                            <p className="catalog-drawer__line-name">
                              <LineLink productId={line.productId} name={line.name} onNavigate={() => setOpen(false)} />
                            </p>
                          </div>
                          <QtyField
                            productId={line.productId}
                            name={line.name}
                            quantity={line.quantity}
                            onCommit={(quantity) => setQuantity(line.productId, quantity)}
                          />
                          <button
                            type="button"
                            className="catalog-drawer__remove"
                            onClick={() => remove(line.productId)}
                            aria-label={`Remove ${line.name} from the quote list`}
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                    <div className="catalog-drawer__lines-foot">
                      <button type="button" className="catalog-drawer__ghost" onClick={clear}>
                        Clear all
                      </button>
                    </div>
                  </section>
                ) : (
                  <div className="catalog-drawer__empty">
                    <p className="catalog-drawer__empty-title">Your quote list is empty</p>
                    <p>
                      Add sensors, loggers or a platform from the catalog and they will collect
                      here for a single quote request.
                    </p>
                    <button
                      type="button"
                      className="catalog-drawer__ghost"
                      onClick={() => setOpen(false)}
                    >
                      Browse the catalog
                    </button>
                  </div>
                )}

                <form id="bom-quote-form" className="catalog-drawer__form" onSubmit={onSubmit}>
                  <p className="catalog-drawer__form-title">Request a quote</p>
                  <div className="catalog-drawer__field-row">
                    <label className="catalog-drawer__field">
                      <span>
                        Name <abbr title="required">*</abbr>
                      </span>
                      <input name="name" autoComplete="name" required disabled={!hasLines} />
                    </label>
                    <label className="catalog-drawer__field">
                      <span>
                        Email <abbr title="required">*</abbr>
                      </span>
                      <input
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        disabled={!hasLines}
                      />
                    </label>
                  </div>
                  <div className="catalog-drawer__field-row">
                    <label className="catalog-drawer__field">
                      <span>Company</span>
                      <input name="company" autoComplete="organization" disabled={!hasLines} />
                    </label>
                    <label className="catalog-drawer__field">
                      <span>Phone</span>
                      <input name="phone" type="tel" autoComplete="tel" disabled={!hasLines} />
                    </label>
                  </div>
                  <label className="catalog-drawer__field">
                    <span>
                      Note <abbr title="required">*</abbr>
                    </span>
                    <textarea
                      name="message"
                      rows={3}
                      required
                      minLength={MIN_NOTE}
                      disabled={!hasLines}
                      aria-describedby="bom-note-hint"
                      placeholder="Site, quantities, and the datasheets you need."
                    />
                    <span id="bom-note-hint" className="catalog-drawer__hint">
                      At least {MIN_NOTE} characters.
                    </span>
                  </label>
                </form>
              </>
            )}
          </div>

          {sent ? null : (
            <footer className="catalog-drawer__footer">
              {error ? (
                <p className="catalog-drawer__alert" role="alert">
                  {error}
                </p>
              ) : null}
              {!hasLines ? (
                <p className="catalog-drawer__hint">Add at least one product to send a request.</p>
              ) : null}
              <button
                type="submit"
                form="bom-quote-form"
                className="catalog-drawer__submit catalog-drawer__submit--wide"
                disabled={pending || !hasLines}
              >
                {pending ? "Sending…" : "Request a quote"}
              </button>
            </footer>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
