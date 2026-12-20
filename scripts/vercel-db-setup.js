const { execSync } = require("child_process");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

function normalizeDatabaseUrl(raw) {
  if (!raw) return "";
  let value = String(raw).trim();
  value = value.replace(/^(DATABASE_URL|DIRECT_URL)=/, "").trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  return value;
}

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

const CREATE_TABLE_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS "Category" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "image" TEXT NOT NULL,
    "bg" TEXT DEFAULT '#f0fdf4',
    "parentId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
  )`,
  `CREATE TABLE IF NOT EXISTS "Product" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "categoryId" INTEGER,
    "categorySlug" TEXT NOT NULL,
    "categoryName" TEXT NOT NULL,
    "subcategorySlug" TEXT,
    "subcategoryName" TEXT,
    "price" DOUBLE PRECISION NOT NULL,
    "priceDisplay" TEXT NOT NULL,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 4.8,
    "reviews" INTEGER NOT NULL DEFAULT 0,
    "fresh" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT NOT NULL,
    "bg" TEXT DEFAULT '#f8f9fa',
    "description" TEXT NOT NULL,
    "unit" TEXT NOT NULL DEFAULT '1 kg',
    "origin" TEXT NOT NULL DEFAULT 'Rwanda',
    "inStock" BOOLEAN NOT NULL DEFAULT true,
    "stockCount" INTEGER NOT NULL DEFAULT 50,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
  )`,
  `CREATE TABLE IF NOT EXISTS "Order" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL DEFAULT 'Kigali',
    "district" TEXT NOT NULL DEFAULT 'Gasabo',
    "deliveryNote" TEXT,
    "subtotal" DOUBLE PRECISION NOT NULL,
    "deliveryFee" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total" DOUBLE PRECISION NOT NULL,
    "paymentMethod" TEXT NOT NULL DEFAULT 'momo',
    "paymentStatus" TEXT NOT NULL DEFAULT 'Paid',
    "status" TEXT NOT NULL DEFAULT 'Processing',
    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
  )`,
  `CREATE TABLE IF NOT EXISTS "OrderItem" (
    "id" SERIAL NOT NULL,
    "orderId" TEXT NOT NULL,
    "productId" INTEGER,
    "name" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "qty" INTEGER NOT NULL,
    "image" TEXT NOT NULL,
    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
  )`,
  `CREATE TABLE IF NOT EXISTS "TrackingUpdate" (
    "id" SERIAL NOT NULL,
    "orderId" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TrackingUpdate_pkey" PRIMARY KEY ("id")
  )`,
  `CREATE TABLE IF NOT EXISTS "ContactInquiry" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "subject" TEXT NOT NULL DEFAULT 'order',
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'New',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ContactInquiry_pkey" PRIMARY KEY ("id")
  )`,
  `CREATE TABLE IF NOT EXISTS "NewsletterSubscriber" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "subscribedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "NewsletterSubscriber_pkey" PRIMARY KEY ("id")
  )`,
  `CREATE TABLE IF NOT EXISTS "AdminUser" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT DEFAULT 'Rumwe360 Admin',
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'admin',
    "resetCode" TEXT,
    "resetToken" TEXT,
    "resetExpires" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
  )`,
];

const ALTER_TABLE_STATEMENTS = [
  `ALTER TABLE "Category" ADD COLUMN IF NOT EXISTS "parentId" INTEGER`,
  `ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "subcategorySlug" TEXT`,
  `ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "subcategoryName" TEXT`,
];

const CREATE_INDEX_STATEMENTS = [
  `CREATE UNIQUE INDEX IF NOT EXISTS "Category_name_key" ON "Category"("name")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Category_slug_key" ON "Category"("slug")`,
  `CREATE INDEX IF NOT EXISTS "Category_parentId_idx" ON "Category"("parentId")`,
  `CREATE INDEX IF NOT EXISTS "Product_categorySlug_idx" ON "Product"("categorySlug")`,
  `CREATE INDEX IF NOT EXISTS "Product_subcategorySlug_idx" ON "Product"("subcategorySlug")`,
  `CREATE INDEX IF NOT EXISTS "Product_categoryId_idx" ON "Product"("categoryId")`,
  `CREATE INDEX IF NOT EXISTS "Product_featured_idx" ON "Product"("featured")`,
  `CREATE INDEX IF NOT EXISTS "Product_fresh_idx" ON "Product"("fresh")`,
  `CREATE INDEX IF NOT EXISTS "Product_price_idx" ON "Product"("price")`,
  `CREATE INDEX IF NOT EXISTS "Product_createdAt_idx" ON "Product"("createdAt")`,
  `CREATE INDEX IF NOT EXISTS "Product_categorySlug_createdAt_idx" ON "Product"("categorySlug", "createdAt")`,
  `CREATE INDEX IF NOT EXISTS "Order_status_idx" ON "Order"("status")`,
  `CREATE INDEX IF NOT EXISTS "Order_createdAt_idx" ON "Order"("createdAt")`,
  `CREATE INDEX IF NOT EXISTS "Order_email_idx" ON "Order"("email")`,
  `CREATE INDEX IF NOT EXISTS "Order_phone_idx" ON "Order"("phone")`,
  `CREATE INDEX IF NOT EXISTS "Order_district_idx" ON "Order"("district")`,
  `CREATE INDEX IF NOT EXISTS "OrderItem_orderId_idx" ON "OrderItem"("orderId")`,
  `CREATE INDEX IF NOT EXISTS "OrderItem_productId_idx" ON "OrderItem"("productId")`,
  `CREATE INDEX IF NOT EXISTS "TrackingUpdate_orderId_idx" ON "TrackingUpdate"("orderId")`,
  `CREATE INDEX IF NOT EXISTS "TrackingUpdate_createdAt_idx" ON "TrackingUpdate"("createdAt")`,
  `CREATE INDEX IF NOT EXISTS "ContactInquiry_status_idx" ON "ContactInquiry"("status")`,
  `CREATE INDEX IF NOT EXISTS "ContactInquiry_createdAt_idx" ON "ContactInquiry"("createdAt")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "NewsletterSubscriber_email_key" ON "NewsletterSubscriber"("email")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "AdminUser_email_key" ON "AdminUser"("email")`,
  `CREATE INDEX IF NOT EXISTS "AdminUser_resetToken_idx" ON "AdminUser"("resetToken")`,
  `CREATE INDEX IF NOT EXISTS "AdminUser_resetCode_idx" ON "AdminUser"("resetCode")`,
];

const FOREIGN_KEYS = [
  {
    name: "Category_parentId_fkey",
    sql: `ALTER TABLE "Category" ADD CONSTRAINT "Category_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE`,
  },
  {
    name: "Product_categoryId_fkey",
    sql: `ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE`,
  },
  {
    name: "OrderItem_orderId_fkey",
    sql: `ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
  },
  {
    name: "OrderItem_productId_fkey",
    sql: `ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE`,
  },
  {
    name: "TrackingUpdate_orderId_fkey",
    sql: `ALTER TABLE "TrackingUpdate" ADD CONSTRAINT "TrackingUpdate_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
  },
];

async function ensureSchema(prisma) {
  for (const sql of CREATE_TABLE_STATEMENTS) {
    await prisma.$executeRawUnsafe(sql);
  }
  for (const sql of ALTER_TABLE_STATEMENTS) {
    await prisma.$executeRawUnsafe(sql);
  }
  for (const sql of CREATE_INDEX_STATEMENTS) {
    await prisma.$executeRawUnsafe(sql);
  }
  for (const fk of FOREIGN_KEYS) {
    const rows = await prisma.$queryRawUnsafe(
      `SELECT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = $1) AS "exists"`,
      fk.name
    );
    if (!rows[0]?.exists) {
      await prisma.$executeRawUnsafe(fk.sql);
    }
  }
}

async function main() {
  if (!process.env.VERCEL) {
    console.log("[vercel-db-setup] Not running on Vercel; skipping schema setup and seed.");
    return;
  }

  const dbUrl = normalizeDatabaseUrl(process.env.DATABASE_URL);
  const directUrl = normalizeDatabaseUrl(process.env.DIRECT_URL);

  if (!dbUrl && !directUrl) {
    console.warn("[vercel-db-setup] No DATABASE_URL or DIRECT_URL set; skipping DB setup.");
    return;
  }

  const candidates = [...new Set([toSupabaseSessionPooler(dbUrl), dbUrl, directUrl].filter(Boolean))];
  console.log("[vercel-db-setup] Ensuring Rumwe360 tables exist (non-destructive)...");

  let workingUrl = null;
  let prisma = null;
  let lastError = null;

  for (const url of candidates) {
    const adapter = new PrismaPg({ connectionString: url });
    const client = new PrismaClient({ adapter });
    try {
      await ensureSchema(client);
      workingUrl = url;
      prisma = client;
      break;
    } catch (err) {
      lastError = err;
      await client.$disconnect().catch(() => {});
    }
  }

  if (!prisma || !workingUrl) {
    throw lastError || new Error("Unable to connect to database to ensure schema.");
  }

  try {
    console.log("[vercel-db-setup] Tables and indexes verified.");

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
          DATABASE_URL: workingUrl,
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
