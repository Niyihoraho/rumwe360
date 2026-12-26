import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma, isDatabaseConnected } from "@/lib/prisma";
import { memoryStore } from "@/lib/dbStore";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const catId = Number(id);
    const dbConnected = await isDatabaseConnected();

    let category: any = null;

    if (dbConnected) {
      if (!isNaN(catId)) {
        category = await prisma.category.findUnique({
          where: { id: catId },
          include: { products: true, subcategories: true },
        });
      } else {
        category = await prisma.category.findUnique({
          where: { slug: id },
          include: { products: true, subcategories: true },
        });
      }
    } else {
      const cats = memoryStore.getCategories();
      const found = cats.find((c) => c.id === catId || c.slug === id);
      if (found) {
        category = {
          ...found,
          subcategories: cats.filter((sub) => sub.parentId === found.id),
        };
      }
    }

    if (!category) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    }

    return NextResponse.json(
      { success: true, category },
      {
        headers: {
          "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
        },
      }
    );
  } catch (error: any) {
    console.error("GET /api/categories/[id] error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const catId = Number(id);
    const body = await request.json();
    const dbConnected = await isDatabaseConnected();

    // Whitelist allowed fields for Prisma Category model
    const dataToUpdate: any = {};
    if (body.name !== undefined) dataToUpdate.name = String(body.name).trim();
    if (body.slug !== undefined) dataToUpdate.slug = String(body.slug).trim();
    if (body.description !== undefined) dataToUpdate.description = String(body.description).trim();
    if (body.image !== undefined) dataToUpdate.image = String(body.image).trim();
    if (body.bg !== undefined) dataToUpdate.bg = String(body.bg).trim();
    if (body.parentId !== undefined) {
      dataToUpdate.parentId =
        body.parentId !== null && body.parentId !== "" && !isNaN(Number(body.parentId))
          ? Number(body.parentId)
          : null;
    }

    let updated: any = null;

    if (dbConnected) {
      // Find current category
      const current = !isNaN(catId)
        ? await prisma.category.findUnique({ where: { id: catId } })
        : await prisma.category.findUnique({ where: { slug: id } });

      if (!current) {
        return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
      }

      updated = await prisma.category.update({
        where: { id: current.id },
        data: dataToUpdate,
      });

      // If name or slug changed, sync linked products
      if (dataToUpdate.name || dataToUpdate.slug) {
        if (current.parentId) {
          const subUpdates: any = {};
          if (dataToUpdate.name) subUpdates.subcategoryName = dataToUpdate.name;
          if (dataToUpdate.slug) subUpdates.subcategorySlug = dataToUpdate.slug;
          await prisma.product.updateMany({
            where: { subcategorySlug: current.slug },
            data: subUpdates,
          });
        } else {
          const productUpdates: any = {};
          if (dataToUpdate.name) productUpdates.categoryName = dataToUpdate.name;
          if (dataToUpdate.slug) productUpdates.categorySlug = dataToUpdate.slug;

          await prisma.product.updateMany({
            where: {
              OR: [
                { categoryId: current.id },
                { categorySlug: current.slug },
              ],
            },
            data: productUpdates,
          });
        }
      }
    }

    // Keep memoryStore in sync
    const cats = memoryStore.getCategories();
    const idx = cats.findIndex((c) => c.id === catId || c.slug === id);
    if (idx !== -1) {
      const oldSlug = cats[idx].slug;
      cats[idx] = { ...cats[idx], ...dataToUpdate };
      if (!updated) updated = cats[idx];

      if (dataToUpdate.name || dataToUpdate.slug) {
        const prods = memoryStore.getProducts();
        memoryStore.setProducts(
          prods.map((p) => {
            if (p.categorySlug === oldSlug) {
              return {
                ...p,
                category: dataToUpdate.name || p.category,
                categoryName: dataToUpdate.name || p.categoryName,
                categorySlug: dataToUpdate.slug || p.categorySlug,
              };
            }
            return p;
          })
        );
      }
    }

    if (!updated) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    }

    try {
      revalidatePath("/api/categories");
      revalidatePath("/shop");
      revalidatePath("/");
      revalidateTag("categories", "max");
    } catch (_) {}

    return NextResponse.json({ success: true, category: updated });
  } catch (error: any) {
    console.error("PATCH /api/categories/[id] error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const catId = Number(id);
    const dbConnected = await isDatabaseConnected();

    if (dbConnected) {
      const existing = !isNaN(catId)
        ? await prisma.category.findUnique({ where: { id: catId } })
        : await prisma.category.findUnique({ where: { slug: id } });

      if (existing) {
        if (existing.parentId) {
          // Deleting a subcategory: unlink subcategory fields on products
          await prisma.product.updateMany({
            where: { subcategorySlug: existing.slug },
            data: { subcategorySlug: null, subcategoryName: null },
          });
        } else {
          // Deleting a parent category: unlink products and detach child subcategories
          await prisma.product.updateMany({
            where: { categoryId: existing.id },
            data: { categoryId: null },
          });
          await prisma.category.updateMany({
            where: { parentId: existing.id },
            data: { parentId: null },
          });
        }

        await prisma.category.delete({
          where: { id: existing.id },
        });
      }
    }

    // Keep memoryStore in sync
    const cats = memoryStore
      .getCategories()
      .filter((c) => c.id !== catId && c.slug !== id)
      .map((c) => (c.parentId === catId ? { ...c, parentId: null } : c));
    memoryStore.setCategories(cats);

    try {
      revalidatePath("/api/categories");
      revalidatePath("/shop");
      revalidatePath("/");
      revalidateTag("categories", "max");
    } catch (_) {}

    return NextResponse.json({ success: true, message: "Category deleted successfully" });
  } catch (error: any) {
    console.error("DELETE /api/categories/[id] error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
