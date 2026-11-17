/**
 * Create or update an admin user with email/password.
 *
 * Usage:
 *   npx tsx scripts/create-admin.ts you@heydayventures.com 'YourStrongPassword'
 *
 * Or via env:
 *   ADMIN_EMAIL=... ADMIN_PASSWORD=... npx tsx scripts/create-admin.ts
 */
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

const ALLOWED = ["@heydayventures.com", "@heydayventures.co.in"];

async function main() {
  const email = (process.argv[2] || process.env.ADMIN_EMAIL || "")
    .toLowerCase()
    .trim();
  const password = process.argv[3] || process.env.ADMIN_PASSWORD || "";

  if (!email || !password) {
    console.error(
      "Usage: npx tsx scripts/create-admin.ts <email> <password>\nOr set ADMIN_EMAIL and ADMIN_PASSWORD.",
    );
    process.exit(1);
  }

  if (!ALLOWED.some((d) => email.endsWith(d))) {
    console.error(
      `Email must end with ${ALLOWED.join(" or ")}.`,
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.upsert({
    where: { email },
    create: {
      email,
      name: "Admin",
      passwordHash,
      role: "ADMIN",
      isAllowlisted: true,
      emailVerified: new Date(),
    },
    update: {
      passwordHash,
      role: "ADMIN",
      isAllowlisted: true,
    },
  });

  console.log(`Admin ready: ${user.email} (${user.role})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
