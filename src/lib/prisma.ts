import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function isTransientDbNoise(message: string) {
  return (
    message.includes("Can't reach database server") ||
    message.includes("P1001") ||
    message.includes("P1002") ||
    message.includes("P1017") ||
    message.includes("Server has closed the connection") ||
    message.includes("Connection refused")
  );
}

function createPrismaClient() {
  const client = new PrismaClient({
    // Route errors through an event sink so offline MySQL doesn't spam the marketing site.
    log: [{ emit: "event", level: "error" }],
  });

  client.$on("error", (event) => {
    if (isTransientDbNoise(event.message)) return;
    console.error("[prisma]", event.message);
  });

  return client;
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
