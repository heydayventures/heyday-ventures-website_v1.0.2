"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function MorphingDialog({
  layoutId,
  label,
  surface,
  children,
}: {
  layoutId: string;
  label: string;
  surface: (open: () => void, triggerRef: RefObject<HTMLButtonElement | null>) => ReactNode;
  children: (close: () => void) => ReactNode;
}) {
  const reduce = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [holdHeight, setHoldHeight] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  const openDialog = useCallback(() => {
    const height = slotRef.current?.getBoundingClientRect().height ?? 0;
    if (height) setHoldHeight(height);
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const node = dialogRef.current;
    if (!node) return;

    const focusable = () => Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE));
    const initial = node.querySelector<HTMLElement>("[data-inspect-initial]");
    (initial ?? focusable()[0] ?? node).focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const list = focusable();
      if (list.length === 0) {
        event.preventDefault();
        return;
      }
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;
      const outside = !node || !node.contains(active);
      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open, close]);

  const sheet = open && mounted ? (
    createPortal(
      <div className="catalog-inspect">
        <button type="button" className="catalog-inspect__scrim" aria-label="Close quick inspect" onClick={close} />
        <div className="catalog-inspect__stage">
          <motion.div
            ref={dialogRef}
            layoutId={reduce ? undefined : layoutId}
            className="catalog-inspect__sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={reduce ? { opacity: 0 } : false}
            animate={reduce ? { opacity: 1 } : undefined}
            transition={reduce ? { duration: 0.12 } : { type: "spring", stiffness: 320, damping: 32 }}
          >
            <span id={titleId} className="sr-only">
              {label}
            </span>
            {children(close)}
          </motion.div>
        </div>
      </div>,
      document.body,
    )
  ) : null;

  return (
    <>
      {!open || reduce ? (
        <motion.div
          ref={slotRef}
          layoutId={!reduce && !open ? layoutId : undefined}
          className="catalog-morph-surface"
        >
          {surface(openDialog, triggerRef)}
        </motion.div>
      ) : (
        <div className="catalog-morph-hold" style={holdHeight ? { minHeight: holdHeight } : undefined} />
      )}
      {sheet}
    </>
  );
}
