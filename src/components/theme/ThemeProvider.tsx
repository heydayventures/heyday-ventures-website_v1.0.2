"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type Theme = "light" | "dark";

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: (source?: HTMLElement) => void;
  ready: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "heyday-theme";
const REVEAL_MS = 1250;
const REVEAL_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

function revealGeometry(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const vv = window.visualViewport;
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const vw = Math.max(window.innerWidth, vv?.width ?? 0);
  const vh = Math.max(window.innerHeight, vv?.height ?? 0);
  const end = Math.ceil(
    Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)),
  );
  return { x, y, end };
}

function supportsViewTransition() {
  return (
    typeof document !== "undefined" &&
    "startViewTransition" in document &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [ready, setReady] = useState(false);
  const busy = useRef(false);
  const themeRef = useRef<Theme>("dark");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const next: Theme = stored === "light" ? "light" : "dark";
    themeRef.current = next;
    setThemeState(next);
    applyTheme(next);
    setReady(true);
  }, []);

  const commitTheme = useCallback((next: Theme) => {
    themeRef.current = next;
    applyTheme(next);
    setThemeState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const setTheme = useCallback(
    (next: Theme) => {
      if (busy.current || next === themeRef.current) return;
      commitTheme(next);
    },
    [commitTheme],
  );

  const toggleTheme = useCallback((source?: HTMLElement) => {
    if (busy.current) return;
    const next: Theme = themeRef.current === "dark" ? "light" : "dark";

    if (!source || !supportsViewTransition()) {
      commitTheme(next);
      return;
    }

    const root = document.documentElement;
    const { x, y, end } = revealGeometry(source);

    root.classList.add("theme-revealing");
    root.style.setProperty("--theme-reveal-x", `${x}px`);
    root.style.setProperty("--theme-reveal-y", `${y}px`);
    busy.current = true;
    themeRef.current = next;

    const transition = document.startViewTransition(() => {
      applyTheme(next);
      window.localStorage.setItem(STORAGE_KEY, next);
    });
    setThemeState(next);

    transition.ready
      .then(() => {
        root.animate(
          [
            { clipPath: `circle(0px at ${x}px ${y}px)` },
            { clipPath: `circle(${end}px at ${x}px ${y}px)` },
          ],
          {
            duration: REVEAL_MS,
            easing: REVEAL_EASE,
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {
        /* VT cancelled / unsupported mid-flight */
      });

    transition.finished
      .catch(() => {
        /* ignore */
      })
      .finally(() => {
        root.classList.remove("theme-revealing");
        root.style.removeProperty("--theme-reveal-x");
        root.style.removeProperty("--theme-reveal-y");
        busy.current = false;
      });
  }, [commitTheme]);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme, ready }),
    [theme, setTheme, toggleTheme, ready],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
