import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function normalizeDatabaseUrl(raw: string | undefined): string {
  if (!raw) return "";
  let value = raw.trim();
  if (value.startsWith("DATABASE_URL=")) {
    value = value.slice("DATABASE_URL=".length).trim();
  }
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  return value;
}

const rawDatabaseUrl = process.env.DATABASE_URL;
const normalizedDatabaseUrl = normalizeDatabaseUrl(rawDatabaseUrl);

if (!normalizedDatabaseUrl) {
  console.error("[prisma] DATABASE_URL is missing or empty in the current environment.");
} else if (!/^postgres(ql)?:\/\//i.test(normalizedDatabaseUrl)) {
  console.error(
    "[prisma] DATABASE_URL does not start with postgres:// or postgresql:// (length=" +
      normalizedDatabaseUrl.length +
      ", rawStartsWithQuote=" +
      /^['"]/.test((rawDatabaseUrl || "").trim()) +
      ")."
  );
}

const adapter = new PrismaPg({
  connectionString: normalizedDatabaseUrl,
});

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

/**
 * Checks whether the PostgreSQL database connection is alive.
 */
export async function isDatabaseConnected(): Promise<boolean> {
  if (!normalizedDatabaseUrl || normalizedDatabaseUrl.includes("localhost:5432/rumwe360")) {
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
