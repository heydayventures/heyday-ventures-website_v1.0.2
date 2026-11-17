"use client";

import dynamic from "next/dynamic";
import { PRODUCT_NAV } from "@/lib/products";

const AccordionGallery = dynamic(() => import("@/components/AccordionGallery"), {
  ssr: false,
  loading: () => (
    <div
      className="neu w-full animate-pulse rounded-2xl"
      style={{ height: 420 }}
      aria-hidden
    />
  ),
});

const GALLERY_IMAGES: Record<string, string> = {
  "weather-sensors":
    "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=1200&auto=format&fit=crop",
  dataloggers:
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=1200&auto=format&fit=crop",
  software:
    "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&auto=format&fit=crop",
  "pv-analyzer":
    "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?q=80&w=1200&auto=format&fit=crop",
  "sky-forecast":
    "https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=1200&auto=format&fit=crop",
};

const items = PRODUCT_NAV.map((item) => ({
  image:
    GALLERY_IMAGES[item.id] ??
    "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=1200&auto=format&fit=crop",
  label: item.label,
  alt: item.subtitle ? `${item.label} — ${item.subtitle}` : item.label,
  link: item.href ?? item.children?.[0]?.href ?? "/products",
}));

export function HomeProductGallery() {
  return (
    <AccordionGallery
      items={items}
      defaultIndex={0}
      accentColor="var(--color-accent)"
      overlayColor="#0a0a0e"
      textColor="#f5f5f7"
      height={420}
      gap={12}
      radius={14}
      expandRatio={0.46}
      orientation="horizontal"
      duration={0.45}
      ease="power3.out"
      parallax={0.22}
      tilt={0}
      trigger="hover"
      showLabels
      grayscale={false}
      className="w-full"
    />
  );
}
