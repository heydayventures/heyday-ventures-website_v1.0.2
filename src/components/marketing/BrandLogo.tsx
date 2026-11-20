"use client";

import Image from "next/image";
import { useTheme } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/utils";

export function BrandLogo({
  className,
  width = 480,
  height = 81,
  priority = false,
  onDark = false,
}: {
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  /** Force the light-on-dark mark (transparent header over photography). */
  onDark?: boolean;
}) {
  const { theme, ready } = useTheme();
  const src = onDark
    ? "/brand/heyday-logo-dark.png"
    : ready && theme === "dark"
      ? "/brand/heyday-logo-dark.png"
      : "/brand/heyday-logo.png";

  return (
    <Image
      src={src}
      alt="Heyday Ventures"
      width={width}
      height={height}
      sizes="(max-width: 640px) 8.5rem, (max-width: 1024px) 12rem, 15rem"
      className={cn(
        // Mobile stays compact so search/theme/menu keep their seats; desktop scales up.
        "h-[clamp(1.7rem,2.4vw+1.1rem,2.85rem)] w-auto max-h-[2.85rem] max-w-[min(100%,8.75rem)] object-contain object-left sm:max-w-[min(100%,12.5rem)] lg:max-w-[min(100%,15rem)] transition-[height,max-width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        className,
      )}
      priority={priority}
    />
  );
}
