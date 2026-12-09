const { execSync } = require("child_process");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

function toSupabaseSessionPooler(rawUrl) {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.includes("pooler.supabase.com") && parsed.port === "6543") {
      parsed.port = "5432";
      parsed.searchParams.delete("pgbouncer");
      return parsed.toString();
    }
  } catch {
    // Ignore malformed URLs and fall back to original string
  }
  return null;
}

function getPushCandidates(dbUrl, directUrl) {
  const candidates = [];
  const add = (label, url) => {
    if (url && !candidates.some((c) => c.url === url)) {
      candidates.push({ label, url });
    }
  };

  // Supabase Transaction Pooler (port 6543) hangs on `prisma db push` DDL/advisory locks.
  // Prefer Supabase Session Pooler (port 5432) or DIRECT_URL first.
  const sessionUrl = toSupabaseSessionPooler(dbUrl);
  if (sessionUrl) {
    add("Supabase Session Pooler (5432)", sessionUrl);
  }
  if (directUrl) {
    add("DIRECT_URL", directUrl);
  }
  if (dbUrl && !sessionUrl) {
    add("DATABASE_URL", dbUrl);
  } else if (dbUrl) {
    add("DATABASE_URL (fallback)", dbUrl);
  }

  return candidates;
}

function pushSchema(url) {
  execSync("npx prisma db push", {
    stdio: "inherit",
    timeout: 30000,
    env: {
      ...process.env,
      DATABASE_URL: url,
    },
  });
}

async function main() {
  if (!process.env.VERCEL) {
    console.log("[vercel-db-setup] Not running on Vercel; skipping schema push and seed.");
    return;
  }

  const dbUrl = process.env.DATABASE_URL;
  const directUrl = process.env.DIRECT_URL;

  if (!dbUrl && !directUrl) {
    console.warn("[vercel-db-setup] No DATABASE_URL or DIRECT_URL set; skipping DB setup.");
    return;
  }

  const candidates = getPushCandidates(dbUrl, directUrl);
  let workingUrl = null;
  let lastError = null;

  for (const candidate of candidates) {
    console.log(`[vercel-db-setup] Pushing Prisma schema using ${candidate.label}...`);
    try {
      pushSchema(candidate.url);
      workingUrl = candidate.url;
      break;
    } catch (err) {
      lastError = err;
      console.warn(`[vercel-db-setup] Schema push via ${candidate.label} failed: ${err.message}`);
    }
  }

  if (!workingUrl) {
    throw lastError || new Error("All Prisma schema push attempts failed.");
  }

  const runtimeUrl = workingUrl || dbUrl || directUrl;
  const adapter = new PrismaPg({ connectionString: runtimeUrl });
  const prisma = new PrismaClient({ adapter });

  try {
    const [categoryCount, productCount] = await Promise.all([
      prisma.category.count(),
      prisma.product.count(),
    ]);

    if (categoryCount === 0 && productCount === 0) {
      console.log("[vercel-db-setup] Database is empty; running initial seed...");
      execSync("node prisma/seed.js", {
        stdio: "inherit",
        timeout: 30000,
        env: {
          ...process.env,
          DATABASE_URL: runtimeUrl,
        },
      });
    } else {
      console.log(
        `[vercel-db-setup] Database already has ${categoryCount} categories and ${productCount} products; skipping seed.`
      );
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("[vercel-db-setup] Failed:", err);
  process.exit(1);
});
