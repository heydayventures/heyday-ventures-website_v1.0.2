import { PrismaClient, type BlockType } from "@prisma/client";
import { seedProducts } from "./seed-products";

const prisma = new PrismaClient();

async function upsertPage(input: {
  slug: string;
  title: string;
  seoTitle?: string;
  seoDesc?: string;
  status: "DRAFT" | "PUBLISHED";
  blocks: Array<{
    type: BlockType;
    key: string;
    sortOrder: number;
    content: object;
  }>;
}) {
  const page = await prisma.page.upsert({
    where: { slug: input.slug },
    create: {
      slug: input.slug,
      title: input.title,
      seoTitle: input.seoTitle,
      seoDesc: input.seoDesc,
      status: input.status,
      publishedAt: input.status === "PUBLISHED" ? new Date() : null,
      blocks: { create: input.blocks },
    },
    update: {
      title: input.title,
      seoTitle: input.seoTitle,
      seoDesc: input.seoDesc,
      status: input.status,
      publishedAt: input.status === "PUBLISHED" ? new Date() : null,
    },
  });

  for (const block of input.blocks) {
    await prisma.contentBlock.upsert({
      where: { pageId_key: { pageId: page.id, key: block.key } },
      create: {
        pageId: page.id,
        type: block.type,
        key: block.key,
        sortOrder: block.sortOrder,
        content: block.content,
      },
      update: {
        type: block.type,
        sortOrder: block.sortOrder,
        content: block.content,
      },
    });
  }

  return page;
}

async function main() {
  // Remove legacy IA pages from earlier site structure
  const legacy = await prisma.page.findMany({
    where: {
      OR: [
        { slug: "technology" },
        { slug: { startsWith: "solutions" } },
      ],
    },
    select: { id: true },
  });
  if (legacy.length > 0) {
    const ids = legacy.map((p) => p.id);
    await prisma.contentBlock.deleteMany({ where: { pageId: { in: ids } } });
    await prisma.page.deleteMany({ where: { id: { in: ids } } });
  }

  await upsertPage({
    slug: "home",
    title: "Home",
    seoTitle: "Heyday Ventures",
    seoDesc:
      "Sun SCADA, weather sensors, PV Analyzer, and Sky Insight solar forecasting.",
    status: "PUBLISHED",
    blocks: [
      {
        type: "HERO",
        key: "hero",
        sortOrder: 0,
        content: {
          headline: "Our technology. Your success.",
          subhead:
            "Sun SCADA, weather sensors, PV analytics, and solar forecasting built for reliable energy operations.",
          ctaLabel: "Talk to us",
          ctaHref: "/contact",
        },
      },
      {
        type: "CTA",
        key: "bottom_cta",
        sortOrder: 10,
        content: {
          title: "Ready to deploy with Heyday?",
          body: "Tell us about your sites and monitoring goals — we’ll connect you with the right team.",
          ctaLabel: "Contact us",
          ctaHref: "/contact",
        },
      },
    ],
  });

  const productPages = [
    {
      slug: "products/sun-scada",
      title: "Sun SCADA",
      body: "Operator-ready SCADA for solar assets — visibility, alarms, and reliable plant control.",
    },
    {
      slug: "products/weather-sensors",
      title: "Weather Sensors",
      body: "Site-class weather stations that keep solar and outdoor operations decision-ready.",
    },
    {
      slug: "products/pv-analyzer",
      title: "PV Analyzer",
      body: "Diagnostics and baselines that separate weather noise from true plant issues.",
    },
    {
      slug: "products/sky-insight",
      title: "Sky Insight | Solar Forecasting",
      body: "Short-horizon and planning forecasts grounded in site meteorology and plant context.",
    },
  ] as const;

  for (const p of productPages) {
    await upsertPage({
      slug: p.slug,
      title: p.title,
      seoTitle: p.title,
      seoDesc: p.body,
      status: "PUBLISHED",
      blocks: [
        {
          type: "TEXT_BLOCK",
          key: "intro",
          sortOrder: 0,
          content: { title: p.title, body: p.body },
        },
      ],
    });
  }

  await upsertPage({
    slug: "about",
    title: "About Us",
    status: "PUBLISHED",
    blocks: [
      {
        type: "TEXT_BLOCK",
        key: "intro",
        sortOrder: 0,
        content: {
          title: "About Us",
          body: "Heyday Ventures builds technology that helps energy operators monitor, analyze, and forecast with confidence — so your success is powered by systems you can trust.",
        },
      },
    ],
  });

  await upsertPage({
    slug: "careers",
    title: "Careers",
    status: "PUBLISHED",
    blocks: [
      {
        type: "TEXT_BLOCK",
        key: "intro",
        sortOrder: 0,
        content: {
          title: "Careers",
          body: "We’re building products that matter for solar and energy teams. If you care about reliable systems, clear UX, and real-world impact, we’d like to hear from you.",
        },
      },
    ],
  });

  await upsertPage({
    slug: "downloads",
    title: "Downloads",
    status: "PUBLISHED",
    blocks: [
      {
        type: "TEXT_BLOCK",
        key: "intro",
        sortOrder: 0,
        content: {
          title: "Downloads",
          body: "Product datasheets and technical resources will appear here. Need something specific today? Contact our team and we’ll share the latest materials.",
        },
      },
    ],
  });

  await upsertPage({
    slug: "contact",
    title: "Contact Us",
    status: "PUBLISHED",
    blocks: [
      {
        type: "TEXT_BLOCK",
        key: "intro",
        sortOrder: 0,
        content: {
          title: "Contact Us",
          body: "Tell us about your site, product interest, or partnership — we’ll route you to the right team.",
        },
      },
    ],
  });

  await prisma.announcement.updateMany({
    data: { isActive: false },
  });
  await prisma.announcement.create({
    data: {
      title: "Explore our product line",
      body: "Sun SCADA, Weather Sensors, PV Analyzer, and Sky Insight — built for solar operations that can’t afford guesswork.",
      href: "/products",
      isActive: true,
    },
  });

  await seedProducts(prisma);
  console.log("Seed complete for white/crimson site IA.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
