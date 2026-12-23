import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { prisma } from "@/lib/prisma";
import { parsePageBlocks } from "@/lib/validators/blocks";

/**
 * Marketing pages must render even when MySQL is slow or offline (local setup,
 * shared hosting hiccups). Every CMS read is bounded by a timeout, and after a
 * failure we skip the DB for a cool-down so each request doesn't pay the
 * connect timeout again.
 */
const DB_TIMEOUT_MS = 1500;
const DB_COOLDOWN_MS = 60_000;
let dbUnavailableUntil = 0;

function markDbUnavailable() {
  dbUnavailableUntil = Date.now() + DB_COOLDOWN_MS;
}

async function withDb<T>(query: () => Promise<T>): Promise<T> {
  if (Date.now() < dbUnavailableUntil) {
    throw new Error("CMS database cooling down");
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`CMS query exceeded ${DB_TIMEOUT_MS}ms`)),
      DB_TIMEOUT_MS,
    );
  });

  try {
    return await Promise.race([query(), timeout]);
  } catch (error) {
    markDbUnavailable();
    throw error instanceof Error ? error : new Error("CMS database unavailable");
  } finally {
    clearTimeout(timer);
  }
}

// Fetchers catch DB failures so background `unstable_cache` revalidation cannot
// surface an uncaught throw into the RSC / client error overlay.
async function fetchPageBySlug(slug: string, allowDraft: boolean) {
  try {
    const page = await withDb(() =>
      prisma.page.findUnique({
        where: { slug },
        include: { blocks: { orderBy: { sortOrder: "asc" } } },
      }),
    );

    if (!page) return null;
    if (!allowDraft && page.status !== "PUBLISHED") return null;

    return {
      ...page,
      blocks: parsePageBlocks(page.blocks),
    };
  } catch {
    return null;
  }
}

export async function getPageBySlug(slug: string) {
  try {
    // Skip cache entry during cool-down so background revalidation cannot
    // surface an uncaught "cooling down" throw into the RSC stream.
    if (Date.now() < dbUnavailableUntil) return null;

    const { isEnabled } = await draftMode();

    if (isEnabled) {
      // Bypass cache — authenticated preview may see DRAFT.
      return await fetchPageBySlug(slug, true);
    }

    const getCached = unstable_cache(
      async () => fetchPageBySlug(slug, false),
      [`page:${slug}`],
      { tags: [`page:${slug}`, "pages"], revalidate: 300 },
    );

    return await getCached();
  } catch {
    // Static marketing copy on each page is the source of truth when CMS is down.
    return null;
  }
}

const FALLBACK_ANNOUNCEMENTS = [
  {
    id: "fallback-explore-products",
    title: "Explore our product line",
    body: "Sun SCADA, Weather Sensors, PV Analyzer, and Solar Forecasting — built for solar operations that can’t afford guesswork.",
    href: "/products",
    isActive: true,
    startsAt: null,
    endsAt: null,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  },
];

async function fetchActiveAnnouncements() {
  try {
    return await withDb(() =>
      prisma.announcement.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
      }),
    );
  } catch {
    return [];
  }
}

export async function getActiveAnnouncements() {
  try {
    if (Date.now() < dbUnavailableUntil) return FALLBACK_ANNOUNCEMENTS;

    const { isEnabled } = await draftMode();

    if (isEnabled) {
      const live = await fetchActiveAnnouncements();
      return live.length > 0 ? live : FALLBACK_ANNOUNCEMENTS;
    }

    const getCached = unstable_cache(
      async () => fetchActiveAnnouncements(),
      ["announcements"],
      { tags: ["announcements"], revalidate: 300 },
    );

    const cached = await getCached();
    return cached.length > 0 ? cached : FALLBACK_ANNOUNCEMENTS;
  } catch {
    return FALLBACK_ANNOUNCEMENTS;
  }
}
