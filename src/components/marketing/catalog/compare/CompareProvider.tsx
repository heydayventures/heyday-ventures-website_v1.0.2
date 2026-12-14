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

const STORAGE_KEY = "heyday-compare";
export const COMPARE_MAX = 3;

export type CompareItem = { slug: string; name: string; subDiscipline: string };

type CompareValue = {
  items: CompareItem[];
  has: (slug: string) => boolean;
  toggle: (item: CompareItem) => void;
  remove: (slug: string) => void;
  clear: () => void;
  full: boolean;
};

const CompareContext = createContext<CompareValue | null>(null);

export function useCompare() {
  const value = useContext(CompareContext);
  if (!value) throw new Error("useCompare must be used inside CompareProvider");
  return value;
}

/** For components that may render outside the catalog layout. */
export function useCompareMaybe() {
  return useContext(CompareContext);
}

export function compareHref(items: CompareItem[]) {
  return `/products/compare?items=${items.map((item) => item.slug).join(",")}`;
}

/** Up to three products picked from any catalog page, kept for the session. */
export function CompareProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]") as CompareItem[];
      if (Array.isArray(stored)) setItems(stored.slice(0, COMPARE_MAX));
    } catch {
      /* ignore a damaged session value */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage can be unavailable (private mode); the list still works in memory */
    }
  }, [items, ready]);

  const has = useCallback((slug: string) => items.some((item) => item.slug === slug), [items]);

  const toggle = useCallback((item: CompareItem) => {
    setItems((current) => {
      if (current.some((entry) => entry.slug === item.slug)) {
        return current.filter((entry) => entry.slug !== item.slug);
      }
      if (current.length >= COMPARE_MAX) return current;
      return [...current, item];
    });
  }, []);

  const remove = useCallback((slug: string) => {
    setItems((current) => current.filter((entry) => entry.slug !== slug));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({ items, has, toggle, remove, clear, full: items.length >= COMPARE_MAX }),
    [items, has, toggle, remove, clear],
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}
