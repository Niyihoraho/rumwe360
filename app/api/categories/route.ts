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
        include: {
          _count: { select: { products: true } },
          subcategories: { orderBy: { id: "asc" } },
        },
        orderBy: { id: "asc" },
      });
      const subCounts = await prisma.product.groupBy({
        by: ["subcategorySlug"],
        _count: { _all: true },
        where: { subcategorySlug: { not: null } },
      });
      const subCountMap = new Map<string, number>();
      for (const row of subCounts) {
        if (row.subcategorySlug) subCountMap.set(row.subcategorySlug, row._count._all);
      }

      categories = dbCategories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description || "",
        image: c.image,
        bg: c.bg || "#f0fdf4",
        parentId: c.parentId ?? null,
        itemCount: c.parentId ? (subCountMap.get(c.slug) ?? c._count?.products ?? 0) : (c._count?.products || 0),
        subcategories: (c.subcategories || []).map((sub) => ({
          id: sub.id,
          name: sub.name,
          slug: sub.slug,
          description: sub.description || "",
          image: sub.image,
          bg: sub.bg || "#f0fdf4",
          parentId: sub.parentId ?? c.id,
          itemCount: subCountMap.get(sub.slug) ?? 0,
        })),
      }));
    } else {
      const cats = memoryStore.getCategories();
      const prods = memoryStore.getProducts();
      categories = cats.map((c) => {
        const parentId = c.parentId ?? null;
        const children = cats
          .filter((sub) => sub.parentId === c.id)
          .map((sub) => ({
            ...sub,
            parentId: c.id,
            itemCount: prods.filter(
              (p) => p.subcategorySlug === sub.slug || p.categorySlug === sub.slug
            ).length,
          }));
        return {
          ...c,
          parentId,
          itemCount: parentId
            ? prods.filter((p) => p.subcategorySlug === c.slug || p.categorySlug === c.slug).length
            : prods.filter(
                (p) => p.categorySlug === c.slug || p.categoryName === c.name || p.category === c.name
              ).length,
          subcategories: children,
        };
      });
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
    const { name, slug, description, image, bg, parentId } = body;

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
    const parsedParentId =
      parentId !== undefined && parentId !== null && parentId !== ""
        ? Number(parentId)
        : null;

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
          parentId: parsedParentId && !isNaN(parsedParentId) ? parsedParentId : null,
        },
      });
      newCategory = { ...newCategory, itemCount: 0, subcategories: [] };
    } else {
      newCategory = {
        id: Date.now(),
        name: cleanName,
        slug: cleanSlug,
        description: description ? String(description).trim() : "",
        image: image ? String(image).trim() : "/image/product-bananas.jpg",
        bg: bg ? String(bg).trim() : "#f0fdf4",
        parentId: parsedParentId && !isNaN(parsedParentId) ? parsedParentId : null,
        itemCount: 0,
        subcategories: [],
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
