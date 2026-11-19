import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { prisma } from "@/lib/prisma";
import { parsePageBlocks } from "@/lib/validators/blocks";

/**
 * Marketing pages must render even when MySQL is slow or offline (local setup,
 * shared hosting hiccups). Every CMS read is bounded by a timeout, and after a
 * failure we skip the DB for a short cool-down so each request doesn't pay the
 * full connect timeout again.
 */
const DB_TIMEOUT_MS = 2500;
const DB_COOLDOWN_MS = 30_000;
let dbUnavailableUntil = 0;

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
    dbUnavailableUntil = Date.now() + DB_COOLDOWN_MS;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

// Fetchers throw on failure so `unstable_cache` never stores a fallback value.
async function fetchPageBySlug(slug: string, allowDraft: boolean) {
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
}

export async function getPageBySlug(slug: string) {
  const { isEnabled } = await draftMode();

  try {
    if (isEnabled) {
      // Bypass cache — authenticated preview may see DRAFT.
      return await fetchPageBySlug(slug, true);
    }

    const getCached = unstable_cache(
      async () => fetchPageBySlug(slug, false),
      [`page:${slug}`],
      { tags: [`page:${slug}`, "pages"] },
    );

    return await getCached();
  } catch {
    // Fall back to the static copy baked into each page.
    return null;
  }
}

const FALLBACK_ANNOUNCEMENTS = [
  {
    id: "fallback-explore-products",
    title: "Explore our product line",
    body: "Sun SCADA, Weather Sensors, PV Analyzer, and Sky Insight — built for solar operations that can’t afford guesswork.",
    href: "/products",
    isActive: true,
    startsAt: null,
    endsAt: null,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  },
];

async function fetchActiveAnnouncements() {
  return withDb(() =>
    prisma.announcement.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    }),
  );
}

export async function getActiveAnnouncements() {
  const { isEnabled } = await draftMode();

  try {
    if (isEnabled) {
      const live = await fetchActiveAnnouncements();
      return live.length > 0 ? live : FALLBACK_ANNOUNCEMENTS;
    }

    const getCached = unstable_cache(
      async () => fetchActiveAnnouncements(),
      ["announcements"],
      { tags: ["announcements"] },
    );

    const cached = await getCached();
    return cached.length > 0 ? cached : FALLBACK_ANNOUNCEMENTS;
  } catch {
    return FALLBACK_ANNOUNCEMENTS;
  }
}
