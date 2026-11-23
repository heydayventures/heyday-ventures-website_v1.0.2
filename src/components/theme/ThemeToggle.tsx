"use client";

import { useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTheme } from "@/components/theme/ThemeProvider";
import {
  ThemeMoonIcon,
  ThemeSunIcon,
} from "@/components/theme/ThemeToggleIcons";
import { cn } from "@/lib/utils";

export function ThemeToggle({
  className,
  glass = false,
}: {
  className?: string;
  glass?: boolean;
}) {
  const { theme, toggleTheme, ready } = useTheme();
  const reduce = useReducedMotion();
  const btnRef = useRef<HTMLButtonElement>(null);
  const isDark = theme === "dark";

  function onToggle() {
    const el = btnRef.current;
    if (!el) {
      toggleTheme();
      return;
    }
    const rect = el.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  }

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onToggle}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={cn(
        "neu-pressable theme-toggle-btn inline-flex size-9 items-center justify-center rounded-full border-0",
        glass
          ? "neu-raised-dark text-white"
          : "neu-chrome text-text hover:text-accent",
        !ready && "opacity-0",
        className,
      )}
    >
      <span className="theme-toggle-stage" aria-hidden>
        <AnimatePresence initial={false}>
          {isDark ? (
            <motion.span
              key="sun"
              className="theme-toggle-icon theme-toggle-icon--sun"
              initial={
                reduce
                  ? false
                  : { opacity: 0, scale: 0.88, rotate: -16 }
              }
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={
                reduce
                  ? undefined
                  : { opacity: 0, scale: 0.88, rotate: 16 }
              }
              transition={{
                duration: 0.7,
                ease: [0.45, 0.05, 0.25, 1],
              }}
            >
              <ThemeSunIcon className="theme-sun" />
            </motion.span>
          ) : (
            <motion.span
              key="moon"
              className="theme-toggle-icon theme-toggle-icon--moon"
              initial={
                reduce
                  ? false
                  : { opacity: 0, scale: 0.88, rotate: 16 }
              }
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={
                reduce
                  ? undefined
                  : { opacity: 0, scale: 0.88, rotate: -16 }
              }
              transition={{
                duration: 0.7,
                ease: [0.45, 0.05, 0.25, 1],
              }}
            >
              <ThemeMoonIcon className="theme-moon" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </button>
  );
}
