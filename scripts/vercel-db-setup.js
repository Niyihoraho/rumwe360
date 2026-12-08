const { execSync } = require("child_process");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

function pushSchema(dbUrl) {
  execSync("npx prisma db push", {
    stdio: "inherit",
    env: {
      ...process.env,
      DATABASE_URL: dbUrl,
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

  console.log("[vercel-db-setup] Pushing Prisma schema to database...");
  try {
    pushSchema(dbUrl || directUrl);
  } catch (primaryErr) {
    if (directUrl && directUrl !== dbUrl) {
      console.warn("[vercel-db-setup] Primary db push failed, retrying with DIRECT_URL...");
      pushSchema(directUrl);
    } else {
      throw primaryErr;
    }
  }

  const runtimeUrl = dbUrl || directUrl;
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
