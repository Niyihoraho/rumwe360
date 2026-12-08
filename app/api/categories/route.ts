import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma, isDatabaseConnected } from "@/lib/prisma";
import { memoryStore } from "@/lib/dbStore";

export async function GET() {
  try {
    const dbConnected = await isDatabaseConnected();
    let categories: any[] = [];

    if (dbConnected) {
      const dbCategories = await prisma.category.findMany({
        include: { _count: { select: { products: true } } },
        orderBy: { id: "asc" },
      });
      // Map product count
      categories = dbCategories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description || "",
        image: c.image,
        bg: c.bg || "#f0fdf4",
        itemCount: c._count?.products || 0,
      }));
    } else {
      const cats = memoryStore.getCategories();
      const prods = memoryStore.getProducts();
      categories = cats.map((c) => ({
        ...c,
        itemCount: prods.filter(
          (p) => p.categorySlug === c.slug || p.categoryName === c.name || p.category === c.name
        ).length,
      }));
    }

    return NextResponse.json(
      { success: true, count: categories.length, categories },
      {
        headers: {
          "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
        },
      }
    );
  } catch (error: any) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, description, image, bg } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, error: "Category name is required" },
        { status: 400 }
      );
    }

    const cleanName = String(name).trim();
    const cleanSlug = (
      slug ||
      cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
    ).trim();

    const dbConnected = await isDatabaseConnected();
    let newCategory: any;

    if (dbConnected) {
      newCategory = await prisma.category.create({
        data: {
          name: cleanName,
          slug: cleanSlug,
          description: description ? String(description).trim() : "",
          image: image ? String(image).trim() : "/image/product-bananas.jpg",
          bg: bg ? String(bg).trim() : "#f0fdf4",
        },
      });
      newCategory = { ...newCategory, itemCount: 0 };
    } else {
      newCategory = {
        id: Date.now(),
        name: cleanName,
        slug: cleanSlug,
        description: description ? String(description).trim() : "",
        image: image ? String(image).trim() : "/image/product-bananas.jpg",
        bg: bg ? String(bg).trim() : "#f0fdf4",
        itemCount: 0,
      };
    }

    // Keep memoryStore updated
    const cats = memoryStore.getCategories();
    memoryStore.setCategories([...cats, newCategory]);

    try {
      revalidatePath("/api/categories");
      revalidatePath("/shop");
      revalidatePath("/");
      revalidateTag("categories", "max");
    } catch (_) {}

    return NextResponse.json({ success: true, category: newCategory }, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/categories error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create category" },
      { status: 500 }
    );
  }
}
