"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState, useMemo, Suspense } from "react";
import Header from "../../components/Header";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useStore, Product } from "../../context/StoreContext";

function StarRating({ rating }: { rating: number }) {
  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width="11" height="11" viewBox="0 0 20 20" fill={i <= Math.floor(rating) ? "#f59e0b" : "#d1d5db"}>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [justAdded, setJustAdded] = useState(false);
  const inWishlist = isWishlisted(product.id);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <div
      style={{
        background: "white",
        borderRadius: 14,
        border: "1.5px solid #ebebeb",
        overflow: "hidden",
        transition: "all 0.2s ease",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.boxShadow = "0 12px 28px rgba(0,0,0,0.08)";
        e.currentTarget.style.borderColor = "#c6e7cc";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.borderColor = "#ebebeb";
      }}
    >
      <Link
        href={`/product/${product.id}`}
        style={{
          position: "relative",
          background: product.bg || "#f8f9fa",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: 180,
          overflow: "hidden",
          textDecoration: "none",
        }}
      >
        {product.fresh && (
          <span
            style={{
              position: "absolute",
              top: 10,
              left: 10,
              background: "#1a5c2a",
              color: "white",
              fontSize: 10,
              fontWeight: 800,
              padding: "3px 8px",
              borderRadius: 4,
              zIndex: 2,
            }}
          >
            FRESH
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            background: "white",
            border: "none",
            borderRadius: "50%",
            width: 30,
            height: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
            zIndex: 2,
          }}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill={inWishlist ? "#ef4444" : "none"}
            stroke={inWishlist ? "#ef4444" : "#888"}
            strokeWidth="2"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        <Image
          src={product.image}
          alt={product.name}
          width={140}
          height={140}
          style={{ objectFit: "contain" }}
        />
      </Link>

      <div style={{ padding: "14px 14px 16px", flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontSize: 11, color: "#718096", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>
          {product.category}
        </span>
        <Link
          href={`/product/${product.id}`}
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: "#1a1a1a",
            textDecoration: "none",
            lineHeight: 1.35,
          }}
        >
          {product.name}
        </Link>
        <p style={{ fontSize: 15, fontWeight: 800, color: "#1a5c2a", margin: "2px 0 0 0" }}>
          {product.priceDisplay}
        </p>

        <div style={{ display: "flex", alignItems: "center", gap: 6, margin: "2px 0 4px" }}>
          <StarRating rating={product.rating} />
          <span style={{ fontSize: 11, color: "#888" }}>({product.reviews})</span>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          style={{
            marginTop: "auto",
            width: "100%",
            padding: "9px",
            background: justAdded ? "#2d8a3e" : "#1a5c2a",
            color: "white",
            border: "none",
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            fontFamily: "inherit",
            transition: "background 0.2s",
          }}
        >
          {justAdded ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              Added!
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              Add to Cart
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function CategoryDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = typeof params?.slug === "string" ? params.slug : Array.isArray(params?.slug) ? params.slug[0] : "";
  const urlSub = searchParams.get("sub") || "all";
  const { categories, products } = useStore();

  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");
  const [freshOnly, setFreshOnly] = useState(false);
  const [selectedSub, setSelectedSub] = useState<string | null>(null);

  const matchedCat = categories.find((c) => c.slug === slug);
  const parentCat = matchedCat?.parentId
    ? categories.find((c) => c.id === matchedCat.parentId)
    : matchedCat;

  const category = useMemo(
    () =>
      parentCat || {
        id: 0,
        name: slug.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()),
        slug: slug,
        description: "Browse quality products in this category.",
        image: "/image/product-bananas.jpg",
        bg: "#f0fdf4",
        parentId: null,
        subcategories: [],
      },
    [parentCat, slug]
  );

  const subcategories = useMemo(() => {
    if (!category.id) return [];
    if (category.subcategories && category.subcategories.length > 0) {
      return category.subcategories;
    }
    return categories.filter((c) => c.parentId === category.id);
  }, [categories, category]);

  const activeSub =
    selectedSub ??
    (matchedCat?.parentId ? matchedCat.slug : urlSub !== "all" ? urlSub : "all");

  const filteredProducts = useMemo(() => {
    let list = products.filter(
      (p: Product) =>
        p.categorySlug === category.slug ||
        p.category.toLowerCase() === category.name.toLowerCase() ||
        slug === "all"
    );

    if (activeSub && activeSub !== "all") {
      list = list.filter(
        (p: Product) =>
          p.subcategorySlug === activeSub ||
          p.subcategoryName?.toLowerCase() === activeSub.toLowerCase()
      );
    }

    if (freshOnly) {
      list = list.filter((p: Product) => p.fresh);
    }

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [products, slug, category.slug, category.name, activeSub, freshOnly, sortBy]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#fbfbfa" }}>
      <Header />
      <Navbar />

      <div style={{ background: "white", borderBottom: "1px solid #ebebeb" }}>
        <div className="rw-container" style={{ paddingTop: 14, paddingBottom: 14, display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#718096", flexWrap: "wrap" }}>
          <Link href="/" style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>Home</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <Link href="/categories" style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>Categories</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <span style={{ color: "#1a1a1a", fontWeight: 700 }}>{category.name}</span>
        </div>
      </div>

      <main className="rw-main">
        <div
          className="rw-card-pad"
          style={{
            background: "linear-gradient(135deg, #1a5c2a 0%, #236f36 100%)",
            borderRadius: 16,
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 20,
            marginBottom: 32,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ maxWidth: 640, minWidth: 0 }}>
            <span style={{ display: "inline-block", background: "rgba(132,204,22,0.25)", color: "#84cc16", fontSize: 11, fontWeight: 800, padding: "4px 12px", borderRadius: 20, marginBottom: 12 }}>
              CATEGORY STORE
            </span>
            <h1 className="rw-page-title" style={{ fontSize: 32, fontWeight: 800, margin: "0 0 8px 0" }}>
              {category.name}
            </h1>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.85)", margin: 0, lineHeight: 1.6 }}>
              {category.description}
            </p>
          </div>

          <div
            style={{
              width: 100,
              height: 100,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              border: "3px solid rgba(255,255,255,0.3)",
              flexShrink: 0,
            }}
          >
            <Image
              src={category.image}
              alt={category.name}
              width={90}
              height={90}
              style={{ objectFit: "cover" }}
            />
          </div>
        </div>

        {/* Subcategory Filter Pills (shown only if this category has subcategories) */}
        {subcategories.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
            <button
              type="button"
              onClick={() => setSelectedSub("all")}
              style={{
                padding: "8px 16px",
                borderRadius: 999,
                border: activeSub === "all" ? "1.5px solid #1a5c2a" : "1.5px solid #e2e8f0",
                background: activeSub === "all" ? "#1a5c2a" : "#ffffff",
                color: activeSub === "all" ? "#ffffff" : "#334155",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              All {category.name}
            </button>
            {subcategories.map((sub) => {
              const isSelected = activeSub === sub.slug;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSub(sub.slug)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 999,
                    border: isSelected ? "1.5px solid #1a5c2a" : "1.5px solid #e2e8f0",
                    background: isSelected ? "#1a5c2a" : "#ffffff",
                    color: isSelected ? "#ffffff" : "#334155",
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  {sub.name}
                </button>
              );
            })}
          </div>
        )}

        <div
          style={{
            background: "white",
            borderRadius: 12,
            border: "1.5px solid #ebebeb",
            padding: "16px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 28,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "#1a1a1a" }}>
              Showing {filteredProducts.length} items
            </span>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#4a5568", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={freshOnly}
                onChange={(e) => setFreshOnly(e.target.checked)}
                style={{ width: 16, height: 16, accentColor: "#1a5c2a", cursor: "pointer" }}
              />
              Fresh Farm Only
            </label>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 13, color: "#718096", fontWeight: 600 }}>Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "featured" | "price-asc" | "price-desc" | "rating")}
              style={{
                height: 38,
                padding: "0 12px",
                borderRadius: 8,
                border: "1.5px solid #e2e8f0",
                fontSize: 13,
                fontWeight: 600,
                color: "#1a1a1a",
                background: "#fafafa",
                outline: "none",
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Customer Rated</option>
            </select>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "64px 20px", background: "white", borderRadius: 16, border: "1.5px solid #ebebeb" }}>
            <p style={{ fontSize: 18, fontWeight: 700, color: "#1a1a1a", marginBottom: 8 }}>
              No products found in this category
            </p>
            <p style={{ fontSize: 14, color: "#718096", marginBottom: 20 }}>
              Try adjusting your filter or explore our other fresh categories.
            </p>
            <Link
              href="/shop"
              style={{
                display: "inline-block",
                padding: "10px 24px",
                background: "#1a5c2a",
                color: "white",
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          <div className="rw-product-grid">
            {filteredProducts.map((product: Product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function CategoryDetailPage() {
  return (
    <Suspense fallback={<div style={{ padding: 60, textAlign: "center", color: "#64748b" }}>Loading category...</div>}>
      <CategoryDetailContent />
    </Suspense>
  );
}
