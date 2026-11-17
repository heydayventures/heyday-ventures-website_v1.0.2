"use client";

import Image from "next/image";
import { useTheme } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/utils";

export function BrandLogo({
  className,
  width = 480,
  height = 126,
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
      sizes="(max-width: 640px) 220px, (max-width: 1024px) 280px, 340px"
      className={cn(
        "h-[clamp(2.75rem,4.5vw,3.85rem)] w-auto transition-[height,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        className,
      )}
      priority={priority}
    />
  );
}
