"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useMemo, Suspense } from "react";
import Header from "../components/Header";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useStore, Product } from "../context/StoreContext";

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

function ShopContent({ initialQuery, initialCategory }: { initialQuery: string; initialCategory: string }) {
  const router = useRouter();

  const { products, categories, wishlist } = useStore();

  const [search, setSearch] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");
  const [priceRange, setPriceRange] = useState<"all" | "under2k" | "2k-5k" | "above5k">("all");
  const [freshOnly, setFreshOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (selectedCategory !== "all") {
      list = list.filter(
        (p) =>
          p.categorySlug === selectedCategory ||
          p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (selectedSubcategory !== "all") {
      list = list.filter(
        (p) =>
          p.subcategorySlug === selectedSubcategory ||
          p.subcategoryName?.toLowerCase() === selectedSubcategory.toLowerCase()
      );
    }

    if (freshOnly) {
      list = list.filter((p) => p.fresh);
    }

    if (priceRange === "under2k") {
      list = list.filter((p) => p.price < 2000);
    } else if (priceRange === "2k-5k") {
      list = list.filter((p) => p.price >= 2000 && p.price <= 5000);
    } else if (priceRange === "above5k") {
      list = list.filter((p) => p.price > 5000);
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    } else {
      // Keep saved/wishlisted products at the top by default
      list.sort((a, b) => {
        const aSaved = wishlist.includes(a.id);
        const bSaved = wishlist.includes(b.id);
        if (aSaved && !bSaved) return -1;
        if (!aSaved && bSaved) return 1;
        if (aSaved && bSaved) {
          return wishlist.indexOf(b.id) - wishlist.indexOf(a.id);
        }
        return 0;
      });
    }

    return list;
  }, [products, wishlist, search, selectedCategory, selectedSubcategory, freshOnly, priceRange, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * itemsPerPage;
    return filteredProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProducts, safeCurrentPage, itemsPerPage]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setSelectedSubcategory("all");
    setPriceRange("all");
    setFreshOnly(false);
    setSortBy("featured");
    setCurrentPage(1);
    router.replace("/shop");
  };

  return (
    <div className="rw-main">
      {/* Title */}
      <div style={{ marginBottom: 24 }}>
        <h1 className="rw-page-title" style={{ fontSize: 32, fontWeight: 800, color: "#1a1a1a", margin: "0 0 6px 0" }}>
          All Products
        </h1>
        <p style={{ fontSize: 14, color: "#718096", margin: 0 }}>
          Browse our complete catalog of farm-fresh groceries, beverages, and household provisions.
        </p>
      </div>

      {/* Mobile Filter Toggle Button */}
      <button
        type="button"
        className="rw-mobile-filter-toggle"
        onClick={() => setFiltersOpen((v) => !v)}
        style={{
          width: "100%",
          alignItems: "center",
          justifyContent: "space-between",
          background: "white",
          border: "1.5px solid #cbd5e1",
          borderRadius: 12,
          padding: "12px 16px",
          marginBottom: 16,
          fontSize: 14,
          fontWeight: 700,
          color: "#0f172a",
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        <span>{filtersOpen ? "Hide Catalog Filters" : "Filter & Categories"}</span>
        <span style={{ color: "#1a5c2a", fontSize: 13 }}>{filtersOpen ? "▲" : "▼"}</span>
      </button>

      <div className="rw-shop-layout">
        {/* Sidebar Filters */}
        <aside className={`rw-sidebar-sticky${filtersOpen ? "" : " rw-sidebar-collapsed"}`}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#1a1a1a", margin: 0 }}>Filters</h2>
            {(search || selectedCategory !== "all" || priceRange !== "all" || freshOnly) && (
              <button
                onClick={clearFilters}
                style={{
                  background: "none",
                  border: "none",
                  color: "#1a5c2a",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                Reset All
              </button>
            )}
          </div>

          {/* Search in Shop */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: "#4a5568", textTransform: "uppercase", display: "block", marginBottom: 8 }}>
              Search Catalog
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. Avocado, Milk..."
              style={{
                width: "100%",
                height: 38,
                padding: "0 12px",
                borderRadius: 8,
                border: "1.5px solid #e2e8f0",
                fontSize: 13,
                outline: "none",
                fontFamily: "inherit",
              }}
            />
          </div>

          {/* Categories */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: "#4a5568", textTransform: "uppercase", display: "block", marginBottom: 10 }}>
              Category
            </label>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <button
                onClick={() => {
                  setSelectedCategory("all");
                  setSelectedSubcategory("all");
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 10px",
                  borderRadius: 6,
                  border: "none",
                  background: selectedCategory === "all" ? "#f0fdf4" : "transparent",
                  color: selectedCategory === "all" ? "#1a5c2a" : "#4a5568",
                  fontWeight: selectedCategory === "all" ? 700 : 500,
                  fontSize: 13,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <span>All Categories</span>
                <span>{products.length}</span>
              </button>

              {categories
                .filter((c) => !c.parentId)
                .map((c) => {
                const count = products.filter((p) => p.categorySlug === c.slug).length;
                const isSelected = selectedCategory === c.slug;
                const subs = c.subcategories && c.subcategories.length > 0
                  ? c.subcategories
                  : categories.filter((sub) => sub.parentId === c.id);
                return (
                  <div key={c.id} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <button
                      onClick={() => {
                        setSelectedCategory(c.slug);
                        setSelectedSubcategory("all");
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "8px 10px",
                        borderRadius: 6,
                        border: "none",
                        background: isSelected ? "#f0fdf4" : "transparent",
                        color: isSelected ? "#1a5c2a" : "#4a5568",
                        fontWeight: isSelected ? 700 : 500,
                        fontSize: 13,
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      <span>{c.name}</span>
                      <span style={{ fontSize: 11, color: "#a0aec0" }}>{count}</span>
                    </button>
                    {isSelected && subs.length > 0 && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 2, paddingLeft: 14, borderLeft: "2px solid #bbf7d0", marginLeft: 10 }}>
                        {subs.map((sub) => {
                          const subActive = selectedSubcategory === sub.slug;
                          return (
                            <button
                              key={sub.id}
                              onClick={() => setSelectedSubcategory(subActive ? "all" : sub.slug)}
                              style={{
                                padding: "6px 10px",
                                borderRadius: 6,
                                border: "none",
                                background: subActive ? "#1a5c2a" : "transparent",
                                color: subActive ? "#ffffff" : "#475569",
                                fontWeight: subActive ? 700 : 500,
                                fontSize: 12,
                                cursor: "pointer",
                                textAlign: "left",
                              }}
                            >
                              {sub.name}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Price Range */}
          <div style={{ marginBottom: 24, borderTop: "1px solid #f0f0f0", paddingTop: 18 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: "#4a5568", textTransform: "uppercase", display: "block", marginBottom: 10 }}>
              Price (RWF)
            </label>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { id: "all", label: "All Prices" },
                { id: "under2k", label: "Under RWF 2,000" },
                { id: "2k-5k", label: "RWF 2,000 – RWF 5,000" },
                { id: "above5k", label: "Above RWF 5,000" },
              ].map((p) => (
                <label key={p.id} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#4a5568", cursor: "pointer" }}>
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceRange === p.id}
                    onChange={() => setPriceRange(p.id as "all" | "under2k" | "2k-5k" | "above5k")}
                    style={{ accentColor: "#1a5c2a", cursor: "pointer" }}
                  />
                  {p.label}
                </label>
              ))}
            </div>
          </div>

          {/* Fresh Only */}
          <div style={{ borderTop: "1px solid #f0f0f0", paddingTop: 18 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "#1a1a1a", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={freshOnly}
                onChange={(e) => setFreshOnly(e.target.checked)}
                style={{ width: 16, height: 16, accentColor: "#1a5c2a", cursor: "pointer" }}
              />
              Fresh Farm Harvest Only
            </label>
          </div>
        </aside>

        {/* Products Main View */}
        <div>
          {/* Sorting & Results Count Header */}
          <div
            style={{
              background: "white",
              borderRadius: 12,
              border: "1.5px solid #ebebeb",
              padding: "14px 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 700, color: "#1a1a1a" }}>
              {filteredProducts.length > 0 ? (
                <>
                  Showing {(safeCurrentPage - 1) * itemsPerPage + 1}–
                  {Math.min(safeCurrentPage * itemsPerPage, filteredProducts.length)} of {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}
                </>
              ) : (
                "0 products"
              )}
            </span>

            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 13, color: "#718096", fontWeight: 600 }}>Per page:</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  style={{
                    height: 38,
                    padding: "0 10px",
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
                  <option value={12}>12</option>
                  <option value={24}>24</option>
                  <option value={48}>48</option>
                </select>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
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
          </div>

          {/* Grid */}
          {filteredProducts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 20px", background: "white", borderRadius: 16, border: "1.5px solid #ebebeb" }}>
              <p style={{ fontSize: 18, fontWeight: 700, color: "#1a1a1a", marginBottom: 8 }}>
                No matching products found
              </p>
              <p style={{ fontSize: 14, color: "#718096", marginBottom: 20 }}>
                Try adjusting your search filters or resetting all filters.
              </p>
              <button
                onClick={clearFilters}
                style={{
                  padding: "10px 24px",
                  background: "#1a5c2a",
                  color: "white",
                  border: "none",
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="rw-product-grid" style={{ marginBottom: 32 }}>
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination Bar */}
              {totalPages > 1 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    marginTop: 20,
                    padding: "16px 0",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handlePageChange(Math.max(1, safeCurrentPage - 1))}
                    disabled={safeCurrentPage === 1}
                    style={{
                      padding: "8px 16px",
                      borderRadius: 8,
                      border: "1.5px solid #cbd5e1",
                      background: safeCurrentPage === 1 ? "#f8fafc" : "white",
                      color: safeCurrentPage === 1 ? "#94a3b8" : "#0f172a",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: safeCurrentPage === 1 ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    ← Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                    const isActive = pageNum === safeCurrentPage;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => handlePageChange(pageNum)}
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 8,
                          border: isActive ? "1.5px solid #1a5c2a" : "1.5px solid #cbd5e1",
                          background: isActive ? "#1a5c2a" : "white",
                          color: isActive ? "white" : "#0f172a",
                          fontSize: 13,
                          fontWeight: 700,
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => handlePageChange(Math.min(totalPages, safeCurrentPage + 1))}
                    disabled={safeCurrentPage === totalPages}
                    style={{
                      padding: "8px 16px",
                      borderRadius: 8,
                      border: "1.5px solid #cbd5e1",
                      background: safeCurrentPage === totalPages ? "#f8fafc" : "white",
                      color: safeCurrentPage === totalPages ? "#94a3b8" : "#0f172a",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: safeCurrentPage === totalPages ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ShopContentWrapper() {
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") || "";
  const urlCategory = searchParams.get("category") || "all";
  return <ShopContent key={`${urlQuery}|${urlCategory}`} initialQuery={urlQuery} initialCategory={urlCategory} />;
}

export default function ShopPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#fbfbfa" }}>
      <Header />
      <Navbar />

      {/* Breadcrumb */}
      <div style={{ background: "white", borderBottom: "1px solid #ebebeb" }}>
        <div style={{ maxWidth: 1320, margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#718096" }}>
          <Link href="/" style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>Home</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <span style={{ color: "#1a1a1a", fontWeight: 700 }}>Shop</span>
        </div>
      </div>

      <main style={{ flex: 1 }}>
        <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading Shop...</div>}>
          <ShopContentWrapper />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
