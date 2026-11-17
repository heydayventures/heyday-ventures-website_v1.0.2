"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/utils";

export function ThemeToggle({
  className,
  glass = false,
}: {
  className?: string;
  glass?: boolean;
}) {
  const { theme, toggleTheme, ready } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Light mode" : "Dark mode"}
      className={cn(
        "neu-pressable inline-flex size-9 items-center justify-center rounded-full border-0",
        glass
          ? "neu-raised-dark text-white"
          : "neu-chrome text-text hover:text-accent",
        !ready && "opacity-0",
        className,
      )}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
