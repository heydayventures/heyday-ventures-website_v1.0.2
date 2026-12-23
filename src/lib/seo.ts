import type { Metadata } from "next";
import { COMPANY } from "@/lib/company";

type SeoInput = {
  /** Page title; the root layout appends " · Heyday Ventures" unless `absoluteTitle`. */
  title: string;
  description: string;
  /** Canonical path, e.g. "/products/sensors/smp-10-a" (resolved against metadataBase). */
  path: string;
  image?: { url: string; alt: string };
  /** For thin or private pages (coming soon, compare): keep out of search, still follow links. */
  noindex?: boolean;
  absoluteTitle?: boolean;
};

/**
 * Page metadata with a canonical URL and matching Open Graph / Twitter tags.
 * Use on every public page: child pages that set no openGraph would otherwise
 * share the root's generic title in link previews.
 */
/** src/app/opengraph-image.png: pages that set their own openGraph don't inherit it, so it is named here. */
export const DEFAULT_SHARE_IMAGE = {
  url: "/opengraph-image.png",
  alt: "Heyday Ventures: solar weather monitoring, dataloggers and SCADA, supplied and supported in India",
  width: 1200,
  height: 630,
};

/** Search results show about 160 characters; cut longer text at a word and add an ellipsis. */
export function clampDescription(text: string, max = 160) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "")}…`;
}

export function buildMetadata({ title, description: raw, path, image, noindex, absoluteTitle }: SeoInput): Metadata {
  const description = clampDescription(raw);
  const fullTitle = absoluteTitle ? title : `${title} · ${COMPANY.name}`;
  const share = image ?? DEFAULT_SHARE_IMAGE;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: COMPANY.name,
      locale: "en_IN",
      url: path,
      title: fullTitle,
      description,
      images: [{ url: share.url, alt: share.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [share.url],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** Same as buildMetadata, but the CMS page's SEO title/description win when set. */
export async function metadataForPageSlug(
  slug: string,
  fallback: Omit<SeoInput, "title" | "description"> & { title: string; description: string },
): Promise<Metadata> {
  // Loaded lazily so buildMetadata stays free of database code (and testable).
  const { getPageBySlug } = await import("@/lib/content");
  const page = await getPageBySlug(slug);
  return buildMetadata({
    ...fallback,
    title: page?.seoTitle || page?.title || fallback.title,
    description: page?.seoDesc || fallback.description,
  });
}
