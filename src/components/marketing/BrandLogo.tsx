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
      sizes="(max-width: 640px) 11rem, (max-width: 1024px) 13.5rem, 15.5rem"
      className={cn(
        // Height tracks the capsule chrome; width follows intrinsic lockup ratio.
        "h-[clamp(2.45rem,calc(1.35rem+2.1vw),3.05rem)] w-auto max-h-[3.05rem] max-w-[min(100%,15.5rem)] object-contain object-left transition-[height,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        className,
      )}
      priority={priority}
    />
  );
}
