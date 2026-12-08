import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma, isDatabaseConnected } from "@/lib/prisma";
import { memoryStore } from "@/lib/dbStore";
import { SEED_PRODUCTS, SEED_CATEGORIES, SEED_ORDERS } from "@/lib/seedData";

export async function POST() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const dbConnected = await isDatabaseConnected();

    if (!dbConnected) {
      // Reset memory store to seed data
      memoryStore.setProducts([...SEED_PRODUCTS]);
      memoryStore.setCategories([...SEED_CATEGORIES]);
      memoryStore.setOrders([...SEED_ORDERS]);
      return NextResponse.json({
        success: true,
        message: "Memory store reset to seed data (no DB connection)",
        mode: "memory",
      });
    }

    // DB seeding: clear and re-insert
    // Delete in order to respect FK constraints
    await prisma.trackingUpdate.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.product.deleteMany();
    await prisma.category.deleteMany();

    // Insert categories
    for (const cat of SEED_CATEGORIES) {
      await prisma.category.create({
        data: {
          name: cat.name,
          slug: cat.slug,
          description: cat.description || "",
          image: cat.image,
          bg: cat.bg || "#f0fdf4",
        },
      });
    }

    // Insert products
    for (const prod of SEED_PRODUCTS) {
      const cat = await prisma.category.findFirst({ where: { slug: prod.categorySlug } });
      await prisma.product.create({
        data: {
          name: prod.name,
          categoryId: cat?.id || null,
          categorySlug: prod.categorySlug,
          categoryName: prod.categoryName,
          price: prod.price,
          priceDisplay: prod.priceDisplay,
          rating: prod.rating || 4.8,
          reviews: prod.reviews || 0,
          fresh: prod.fresh || false,
          image: prod.image,
          bg: prod.bg || "#f8f9fa",
          description: prod.description || "",
          unit: prod.unit || "1 kg",
          origin: prod.origin || "Rwanda",
          inStock: prod.inStock ?? true,
          stockCount: prod.stockCount || 50,
          featured: prod.featured || false,
        },
      });
    }
 
    try {
      await prisma.$executeRawUnsafe(
        'SELECT setval(pg_get_serial_sequence(\'"Category"\', \'id\'), coalesce(max(id), 0) + 1, false) FROM "Category";'
      );
      await prisma.$executeRawUnsafe(
        'SELECT setval(pg_get_serial_sequence(\'"Product"\', \'id\'), coalesce(max(id), 0) + 1, false) FROM "Product";'
      );
    } catch (_) {}

    const productCount = await prisma.product.count();
    const categoryCount = await prisma.category.count();

    return NextResponse.json({
      success: true,
      message: `Database seeded with ${categoryCount} categories and ${productCount} products`,
      mode: "database",
      counts: { categories: categoryCount, products: productCount },
    });
  } catch (error: any) {
    console.error("POST /api/seed error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const dbConnected = await isDatabaseConnected();
    if (!dbConnected) {
      return NextResponse.json({
        success: true,
        connected: false,
        mode: "memory",
        counts: {
          products: memoryStore.getProducts().length,
          categories: memoryStore.getCategories().length,
          orders: memoryStore.getOrders().length,
        },
      });
    }

    const [products, categories, orders] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.order.count(),
    ]);

    return NextResponse.json({
      success: true,
      connected: true,
      mode: "database",
      counts: { products, categories, orders },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
