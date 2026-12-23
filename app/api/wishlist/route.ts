import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma, isDatabaseConnected } from "@/lib/prisma";

function getUserEmail(session: { user?: { email?: string | null } } | null): string | null {
  const email = session?.user?.email?.trim().toLowerCase();
  return email || null;
}

/**
 * GET /api/wishlist
 * Returns the signed-in user's saved product IDs (oldest -> newest so indexOf ordering puts newest first)
 */
export async function GET() {
  try {
    const session = await auth();
    const userEmail = getUserEmail(session);
    if (!userEmail) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const dbConnected = await isDatabaseConnected();
    if (!dbConnected) {
      return NextResponse.json({ success: true, wishlist: [] });
    }

    const rows = await prisma.savedProduct.findMany({
      where: { userEmail },
      orderBy: { createdAt: "asc" },
      select: { productId: true },
    });

    return NextResponse.json({
      success: true,
      wishlist: rows.map((r) => r.productId),
    });
  } catch (error: any) {
    console.error("GET /api/wishlist error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * POST /api/wishlist
 * Supports:
 * - { productId: number } -> toggles saved state for this user
 * - { action: "sync", productIds: number[] } -> merges locally saved IDs into the user's DB wishlist
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const userEmail = getUserEmail(session);
    if (!userEmail) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const dbConnected = await isDatabaseConnected();
    if (!dbConnected) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    // Merge localStorage IDs on sign-in
    if (body?.action === "sync" && Array.isArray(body.productIds)) {
      const ids = Array.from(
        new Set(body.productIds.map((id: unknown) => Number(id)).filter((id: number) => Number.isInteger(id) && id > 0))
      ) as number[];

      if (ids.length > 0) {
        const existingProducts = await prisma.product.findMany({
          where: { id: { in: ids } },
          select: { id: true },
        });
        const validIds = existingProducts.map((p) => p.id);

        if (validIds.length > 0) {
          await prisma.savedProduct.createMany({
            data: validIds.map((productId) => ({ userEmail, productId })),
            skipDuplicates: true,
          });
        }
      }

      const rows = await prisma.savedProduct.findMany({
        where: { userEmail },
        orderBy: { createdAt: "asc" },
        select: { productId: true },
      });

      return NextResponse.json({
        success: true,
        wishlist: rows.map((r) => r.productId),
      });
    }

    // Toggle a single product
    const productId = Number(body?.productId);
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ success: false, error: "Valid productId is required" }, { status: 400 });
    }

    const existing = await prisma.savedProduct.findUnique({
      where: { userEmail_productId: { userEmail, productId } },
    });

    let saved = false;
    if (existing) {
      await prisma.savedProduct.delete({
        where: { id: existing.id },
      });
      saved = false;
    } else {
      await prisma.savedProduct.create({
        data: { userEmail, productId },
      });
      saved = true;
    }

    const rows = await prisma.savedProduct.findMany({
      where: { userEmail },
      orderBy: { createdAt: "asc" },
      select: { productId: true },
    });

    return NextResponse.json({
      success: true,
      saved,
      wishlist: rows.map((r) => r.productId),
    });
  } catch (error: any) {
    console.error("POST /api/wishlist error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * DELETE /api/wishlist?productId=123
 */
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    const userEmail = getUserEmail(session);
    if (!userEmail) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const productId = Number(searchParams.get("productId"));
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ success: false, error: "Valid productId is required" }, { status: 400 });
    }

    await prisma.savedProduct.deleteMany({
      where: { userEmail, productId },
    });

    const rows = await prisma.savedProduct.findMany({
      where: { userEmail },
      orderBy: { createdAt: "asc" },
      select: { productId: true },
    });

    return NextResponse.json({
      success: true,
      wishlist: rows.map((r) => r.productId),
    });
  } catch (error: any) {
    console.error("DELETE /api/wishlist error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
