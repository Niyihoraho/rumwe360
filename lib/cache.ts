import { unstable_cache } from "next/cache";
import { prisma, isDatabaseConnected } from "./prisma";

/**
 * Cached fetch for active product categories with tag-based revalidation.
 * Automatically avoids re-executing SQL queries on high-traffic pages.
 */
export const getCachedCategories = unstable_cache(
  async () => {
    const connected = await isDatabaseConnected();
    if (!connected) return [];

    const dbCategories = await prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { id: "asc" },
    });

    return dbCategories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description || "",
      image: c.image,
      bg: c.bg || "#f0fdf4",
      itemCount: c._count?.products || 0,
    }));
  },
  ["categories-list"],
  {
    revalidate: 120, // 2 minutes
    tags: ["categories"],
  }
);

/**
 * Cached fetch for featured products displayed on the homepage.
 */
export const getCachedFeaturedProducts = unstable_cache(
  async () => {
    const connected = await isDatabaseConnected();
    if (!connected) return [];

    const dbProds = await prisma.product.findMany({
      where: { featured: true },
      include: { category: true },
      orderBy: { createdAt: "desc" },
      take: 12,
    });

    return dbProds.map((p) => ({
      ...p,
      category: p.category?.name || p.categoryName || "General",
      categoryName: p.categoryName || p.category?.name || "General",
    }));
  },
  ["featured-products"],
  {
    revalidate: 60, // 60 seconds
    tags: ["products", "featured-products"],
  }
);
