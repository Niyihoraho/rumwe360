import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma, isDatabaseConnected } from "@/lib/prisma";
import { memoryStore } from "@/lib/dbStore";

function formatRWF(amount: number) {
  return "RWF " + amount.toLocaleString("en-US");
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const prodId = Number(id);
    const dbConnected = await isDatabaseConnected();

    let product: any = null;

    if (dbConnected) {
      product = await prisma.product.findUnique({
        where: { id: prodId },
        include: { category: true },
      });
      if (product) {
        product = {
          ...product,
          category: product.category?.name || product.categoryName || "General",
          categoryName: product.categoryName || product.category?.name || "General",
        };
      }
    } else {
      product = memoryStore.getProducts().find((p) => p.id === prodId);
    }

    if (!product) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(
      { success: true, product },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error: any) {
    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const prodId = Number(id);
    const body = await request.json();
    const dbConnected = await isDatabaseConnected();

    // Whitelist and map allowed update fields for Prisma Product model
    const dataToUpdate: any = {};

    if (body.name !== undefined) dataToUpdate.name = String(body.name).trim();
    if (body.price !== undefined) {
      const priceNum = Number(body.price);
      dataToUpdate.price = priceNum;
      dataToUpdate.priceDisplay = formatRWF(priceNum);
    }
    if (body.unit !== undefined) dataToUpdate.unit = String(body.unit).trim();
    if (body.origin !== undefined) dataToUpdate.origin = String(body.origin).trim();
    if (body.fresh !== undefined) dataToUpdate.fresh = Boolean(body.fresh);
    if (body.stockCount !== undefined) {
      const count = Number(body.stockCount);
      dataToUpdate.stockCount = count;
      dataToUpdate.inStock = count > 0;
    }
    if (body.inStock !== undefined) dataToUpdate.inStock = Boolean(body.inStock);
    if (body.featured !== undefined) dataToUpdate.featured = Boolean(body.featured);
    if (body.image !== undefined) dataToUpdate.image = String(body.image).trim();
    if (body.description !== undefined) dataToUpdate.description = String(body.description).trim();
    if (body.bg !== undefined) dataToUpdate.bg = String(body.bg);

    const catName = body.categoryName || body.category;
    if (catName !== undefined) {
      dataToUpdate.categoryName = String(catName).trim();
    }

    if (body.categorySlug !== undefined) {
      const slug = String(body.categorySlug).trim();
      dataToUpdate.categorySlug = slug;
    }

    if (body.subcategoryName !== undefined) {
      dataToUpdate.subcategoryName = body.subcategoryName ? String(body.subcategoryName).trim() : null;
    }
    if (body.subcategorySlug !== undefined) {
      dataToUpdate.subcategorySlug = body.subcategorySlug ? String(body.subcategorySlug).trim() : null;
    }

    let updated: any = null;

    if (dbConnected) {
      // If categorySlug or categoryName changed, also link categoryId
      if (dataToUpdate.categorySlug) {
        const cat = await prisma.category.findFirst({
          where: { slug: dataToUpdate.categorySlug },
        });
        if (cat) {
          dataToUpdate.categoryId = cat.id;
          if (!dataToUpdate.categoryName) {
            dataToUpdate.categoryName = cat.name;
          }
        }
      }

      updated = await prisma.product.update({
        where: { id: prodId },
        data: dataToUpdate,
        include: { category: true },
      });

      if (updated) {
        updated = {
          ...updated,
          category: updated.category?.name || updated.categoryName || "General",
          categoryName: updated.categoryName || updated.category?.name || "General",
        };
      }
    }

    // Always update in memory store as well to keep in sync
    const prods = memoryStore.getProducts();
    const idx = prods.findIndex((p) => p.id === prodId);
    if (idx !== -1) {
      prods[idx] = {
        ...prods[idx],
        ...dataToUpdate,
        category: dataToUpdate.categoryName || prods[idx].category,
        categoryName: dataToUpdate.categoryName || prods[idx].categoryName,
        priceDisplay: dataToUpdate.price !== undefined ? formatRWF(dataToUpdate.price) : prods[idx].priceDisplay,
      };
      if (!updated) updated = prods[idx];
    }

    if (!updated) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    try {
      revalidatePath("/api/products");
      revalidatePath("/shop");
      revalidatePath("/");
      revalidatePath(`/product/${id}`);
      revalidateTag("products", "max");
    } catch (_) {}

    return NextResponse.json({ success: true, product: updated });
  } catch (error: any) {
    console.error("PATCH /api/products/[id] error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const prodId = Number(id);
    const dbConnected = await isDatabaseConnected();

    if (dbConnected) {
      // Check if product exists first
      const existing = await prisma.product.findUnique({ where: { id: prodId } });
      if (existing) {
        await prisma.product.delete({
          where: { id: prodId },
        });
      }
    }

    // Always keep memoryStore in sync
    const prods = memoryStore.getProducts().filter((p) => p.id !== prodId);
    memoryStore.setProducts(prods);

    try {
      revalidatePath("/api/products");
      revalidatePath("/shop");
      revalidatePath("/");
      revalidatePath(`/product/${id}`);
      revalidateTag("products", "max");
    } catch (_) {}

    return NextResponse.json({ success: true, message: `Product ${id} deleted successfully` });
  } catch (error: any) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
