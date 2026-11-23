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
import { flushSync } from "react-dom";

export type Theme = "light" | "dark";

export type ThemeToggleOrigin = { x: number; y: number };

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: (origin?: ThemeToggleOrigin) => void;
  ready: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "heyday-theme";
/* Longer + softer ease — less harsh on the eyes than a hard wipe */
const REVEAL_MS = 920;

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

function revealRadius(x: number, y: number) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  return Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));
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
    flushSync(() => {
      setThemeState(next);
      applyTheme(next);
    });
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const setTheme = useCallback(
    (next: Theme) => {
      if (busy.current || next === themeRef.current) return;
      commitTheme(next);
    },
    [commitTheme],
  );

  const toggleTheme = useCallback(
    (origin?: ThemeToggleOrigin) => {
      if (busy.current) return;
      const next: Theme = themeRef.current === "dark" ? "light" : "dark";

      if (!origin || !supportsViewTransition()) {
        commitTheme(next);
        return;
      }

      const root = document.documentElement;
      const { x, y } = origin;
      const end = revealRadius(x, y);

      root.classList.add("theme-revealing");
      root.style.setProperty("--theme-reveal-x", `${x}px`);
      root.style.setProperty("--theme-reveal-y", `${y}px`);
      busy.current = true;

      const transition = document.startViewTransition(() => {
        commitTheme(next);
      });

      transition.ready
        .then(() => {
          const ease = "cubic-bezier(0.33, 0.1, 0.25, 1)";
          // Soft-lit expand: new theme blooms from the toggle
          root.animate(
            [
              {
                clipPath: `circle(0px at ${x}px ${y}px)`,
                filter: "brightness(0.94) saturate(0.92)",
                opacity: 0.92,
              },
              {
                clipPath: `circle(${end * 0.55}px at ${x}px ${y}px)`,
                filter: "brightness(1.02) saturate(1)",
                opacity: 1,
                offset: 0.55,
              },
              {
                clipPath: `circle(${end}px at ${x}px ${y}px)`,
                filter: "brightness(1) saturate(1)",
                opacity: 1,
              },
            ],
            {
              duration: REVEAL_MS,
              easing: ease,
              pseudoElement: "::view-transition-new(root)",
            },
          );
          // Old theme eases out gently so the edge never feels like a hard cut
          root.animate(
            [
              { opacity: 1, filter: "brightness(1)" },
              { opacity: 0.78, filter: "brightness(0.97)" },
            ],
            {
              duration: REVEAL_MS,
              easing: ease,
              pseudoElement: "::view-transition-old(root)",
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
    },
    [commitTheme],
  );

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
