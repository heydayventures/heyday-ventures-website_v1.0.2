import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.announcement.updateMany({ data: { isActive: false } });
  const created = await prisma.announcement.create({
    data: {
      title: "Explore our product line",
      body: "Sun SCADA, Weather Sensors, PV Analyzer, and Sky Insight — built for solar operations that can’t afford guesswork.",
      href: "/products",
      isActive: true,
    },
  });
  console.log(`Active announcement: ${created.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
