"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { findCatalogProduct } from "@/lib/catalog";
import { BomDrawer } from "./BomDrawer";

const STORAGE_KEY = "heyday-bom";
const SEEDED_KEY = "heyday-bom-wms-logger";
const LOGGER_SLUG = "hs-dl-370-pro";

export type BomLine = {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
};

type BomContextValue = {
  lines: BomLine[];
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (line: Omit<BomLine, "quantity">, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  totalUnits: number;
};

const BomContext = createContext<BomContextValue | null>(null);

export function useBom() {
  const value = useContext(BomContext);
  if (!value) throw new Error("useBom must be used inside BomProvider");
  return value;
}

export function BomProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [lines, setLines] = useState<BomLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as BomLine[];
        if (Array.isArray(parsed)) setLines(parsed);
      }
    } catch {
      /* ignore a damaged session value */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  useEffect(() => {
    if (!ready || !pathname?.includes("/products/weather-monitoring-station")) return;
    if (sessionStorage.getItem(SEEDED_KEY)) return;
    const logger = findCatalogProduct(LOGGER_SLUG);
    if (!logger) return;
    sessionStorage.setItem(SEEDED_KEY, "1");
    setLines((current) => {
      if (current.some((line) => line.productId === logger.slug)) return current;
      return [
        ...current,
        { productId: logger.slug, sku: logger.sku, name: logger.name, quantity: 1 },
      ];
    });
  }, [pathname, ready]);

  const add = useCallback((line: Omit<BomLine, "quantity">, quantity = 1) => {
    setLines((current) => {
      const existing = current.find((item) => item.productId === line.productId);
      if (!existing) return [...current, { ...line, quantity }];
      return current.map((item) =>
        item.productId === line.productId
          ? { ...item, quantity: item.quantity + quantity }
          : item,
      );
    });
    // Deliberately does not open the drawer: a BOM is built from several
    // products, and a panel that slams open on every add blocks browsing.
    // The BOM toggle badge and the button's own state carry the feedback.
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    // A cleared or non-numeric input must not silently drop the line.
    if (!Number.isFinite(quantity)) return;
    const next = Math.min(999, Math.max(1, Math.trunc(quantity)));
    setLines((current) =>
      current.map((item) =>
        item.productId === productId ? { ...item, quantity: next } : item,
      ),
    );
  }, []);

  const remove = useCallback((productId: string) => {
    setLines((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const clear = useCallback(() => {
    setLines([]);
  }, []);

  const totalUnits = useMemo(
    () => lines.reduce((sum, line) => sum + line.quantity, 0),
    [lines],
  );

  const value = useMemo(
    () => ({ lines, open, setOpen, add, setQuantity, remove, clear, totalUnits }),
    [lines, open, add, setQuantity, remove, clear, totalUnits],
  );

  return (
    <BomContext.Provider value={value}>
      {children}
      <BomDrawer />
    </BomContext.Provider>
  );
}
