import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function resolveRuntimeDatabaseUrl(rawUrl: string): string {
  if (!rawUrl) return "";
  try {
    const parsed = new URL(rawUrl);
    // Supabase session pooler (port 5432) caps total clients at 15, which Vercel
    // serverless instances exhaust quickly. Use transaction pooler (port 6543) at runtime.
    if (parsed.hostname.includes("pooler.supabase.com") && (parsed.port === "5432" || !parsed.port)) {
      parsed.port = "6543";
      return parsed.toString();
    }
  } catch {
    // Fall back to the original string if it is not a parseable URL
  }
  return rawUrl;
}

function createPrismaClient(): PrismaClient {
  const connectionString = resolveRuntimeDatabaseUrl(process.env.DATABASE_URL || "");
  const adapter = new PrismaPg({
    connectionString,
    max: process.env.VERCEL ? 3 : 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
  });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? createPrismaClient();
globalForPrisma.prisma = prisma;

/**
 * Checks whether the PostgreSQL database connection is alive.
 */
export async function isDatabaseConnected(): Promise<boolean> {
  if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes("localhost:5432/rumwe360")) {
    // If using the placeholder default, check safely
    try {
      await prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.warn("PostgreSQL connection not reachable, using in-memory store fallback:", error);
    return false;
  }
}
