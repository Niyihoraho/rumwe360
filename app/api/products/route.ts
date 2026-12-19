import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma, isDatabaseConnected } from "@/lib/prisma";
import { memoryStore } from "@/lib/dbStore";

function formatRWF(amount: number) {
  return "RWF " + amount.toLocaleString("en-US");
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const subcategory = searchParams.get("subcategory");
    const q = searchParams.get("q")?.toLowerCase();
    const fresh = searchParams.get("fresh") === "true";
    const sort = searchParams.get("sort");

    // Pagination parameters
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");
    const isPaginated = searchParams.has("page") || (searchParams.has("limit") && limitParam !== "all");

    const page = Math.max(1, parseInt(pageParam || "1", 10));
    // If limit is specified and not "all", use it (capped 1 to 100). Default to 12 if page is given but limit is not.
    const limit = limitParam && limitParam !== "all" 
      ? Math.max(1, Math.min(100, parseInt(limitParam, 10))) 
      : (isPaginated ? 12 : undefined);

    const dbConnected = await isDatabaseConnected();

    let products: any[] = [];
    let total = 0;

    if (dbConnected) {
      const where: any = {};
      if (category && category !== "all") {
        where.categorySlug = category;
      }
      if (subcategory && subcategory !== "all") {
        where.subcategorySlug = subcategory;
      }
      if (fresh) {
        where.fresh = true;
      }
      if (q) {
        where.OR = [
          { name: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          { categoryName: { contains: q, mode: "insensitive" } },
          { subcategoryName: { contains: q, mode: "insensitive" } },
        ];
      }

      const orderBy: any = {};
      if (sort === "price-asc") orderBy.price = "asc";
      else if (sort === "price-desc") orderBy.price = "desc";
      else if (sort === "rating") orderBy.rating = "desc";
      else orderBy.createdAt = "desc";

      const [countResult, dbProds] = await Promise.all([
        prisma.product.count({ where }),
        prisma.product.findMany({
          where,
          orderBy,
          include: { category: true },
          skip: limit ? (page - 1) * limit : undefined,
          take: limit || undefined,
        }),
      ]);

      total = countResult;
      products = dbProds.map((p) => ({
        ...p,
        category: p.category?.name || p.categoryName || "General",
        categoryName: p.categoryName || p.category?.name || "General",
      }));
    } else {
      let allProds = [...memoryStore.getProducts()];

      if (category && category !== "all") {
        allProds = allProds.filter(
          (p) => p.categorySlug === category || p.categoryName === category || p.category === category
        );
      }
      if (subcategory && subcategory !== "all") {
        allProds = allProds.filter(
          (p) => p.subcategorySlug === subcategory || p.subcategoryName === subcategory
        );
      }
      if (fresh) {
        allProds = allProds.filter((p) => p.fresh);
      }
      if (q) {
        allProds = allProds.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description?.toLowerCase().includes(q) ||
            p.categoryName?.toLowerCase().includes(q) ||
            p.category?.toLowerCase().includes(q) ||
            p.subcategoryName?.toLowerCase().includes(q)
        );
      }
      if (sort === "price-asc") allProds.sort((a, b) => a.price - b.price);
      else if (sort === "price-desc") allProds.sort((a, b) => b.price - a.price);
      else if (sort === "rating") allProds.sort((a, b) => b.rating - a.rating);

      total = allProds.length;
      if (limit) {
        const startIndex = (page - 1) * limit;
        products = allProds.slice(startIndex, startIndex + limit);
      } else {
        products = allProds;
      }
    }

    const totalPages = limit ? Math.max(1, Math.ceil(total / limit)) : 1;
    const hasMore = limit ? page < totalPages : false;
    const hasPrev = limit ? page > 1 : false;

    // Cache-Control: allow CDN/browser caching with stale-while-revalidate for fast loads
    return NextResponse.json(
      {
        success: true,
        count: products.length,
        total,
        page: limit ? page : 1,
        limit: limit || total,
        totalPages,
        hasMore,
        hasPrev,
        products,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error: any) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      category,
      categoryName,
      categorySlug,
      subcategoryName,
      subcategorySlug,
      price,
      unit,
      origin,
      fresh,
      stockCount,
      image,
      description,
      featured,
    } = body;

    if (!name || price === undefined) {
      return NextResponse.json(
        { success: false, error: "Product name and price are required" },
        { status: 400 }
      );
    }

    const priceNum = Number(price);
    const priceDisplay = formatRWF(priceNum);
    const dbConnected = await isDatabaseConnected();
    const finalCategoryName = (categoryName || category || "Fruits & Vegetables").trim();
    const finalCategorySlug = (categorySlug || "fruits-vegetables").trim();
    const finalSubcategoryName = subcategoryName ? String(subcategoryName).trim() : null;
    const finalSubcategorySlug = subcategorySlug ? String(subcategorySlug).trim() : null;
    const parsedStock = Number(stockCount) >= 0 ? Number(stockCount) : 50;

    let newProduct: any;

    if (dbConnected) {
      // Find category id if available
      const cat = await prisma.category.findFirst({
        where: { slug: finalCategorySlug },
      });

      const created = await prisma.product.create({
        data: {
          name: String(name).trim(),
          categoryName: finalCategoryName,
          categorySlug: finalCategorySlug,
          subcategoryName: finalSubcategoryName,
          subcategorySlug: finalSubcategorySlug,
          categoryId: cat?.id || null,
          price: priceNum,
          priceDisplay,
          unit: unit ? String(unit).trim() : "1 kg",
          origin: origin ? String(origin).trim() : "Rwanda",
          fresh: Boolean(fresh),
          stockCount: parsedStock,
          image: image ? String(image).trim() : "/image/product-bananas.jpg",
          bg: "#f8f9fa",
          description: description ? String(description).trim() : "",
          featured: Boolean(featured),
          rating: 4.8,
          reviews: 1,
          inStock: parsedStock > 0,
        },
        include: { category: true },
      });

      newProduct = {
        ...created,
        category: created.category?.name || created.categoryName,
        categoryName: created.categoryName,
      };
    } else {
      newProduct = {
        id: Date.now(),
        name: String(name).trim(),
        category: finalCategoryName,
        categoryName: finalCategoryName,
        categorySlug: finalCategorySlug,
        subcategoryName: finalSubcategoryName,
        subcategorySlug: finalSubcategorySlug,
        price: priceNum,
        priceDisplay,
        unit: unit ? String(unit).trim() : "1 kg",
        origin: origin ? String(origin).trim() : "Rwanda",
        fresh: Boolean(fresh),
        stockCount: parsedStock,
        image: image ? String(image).trim() : "/image/product-bananas.jpg",
        bg: "#f8f9fa",
        description: description ? String(description).trim() : "",
        featured: Boolean(featured),
        rating: 4.8,
        reviews: 1,
        inStock: parsedStock > 0,
      };
    }

    // Keep memoryStore updated
    const prods = memoryStore.getProducts();
    memoryStore.setProducts([newProduct, ...prods]);

    // On-demand Next.js cache revalidation
    try {
      revalidatePath("/api/products");
      revalidatePath("/shop");
      revalidatePath("/");
      revalidateTag("products", "max");
    } catch (_) {}

    return NextResponse.json({ success: true, product: newProduct }, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create product" },
      { status: 500 }
    );
  }
}
