"use client";

import Image from "next/image";
import Link from "next/link";
import Header from "../components/Header";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useStore } from "../context/StoreContext";

export default function CategoriesPage() {
  const { categories, products } = useStore();

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#fbfbfa" }}>
      <Header />
      <Navbar />

      {/* Breadcrumb */}
      <div style={{ background: "white", borderBottom: "1px solid #ebebeb" }}>
        <div className="rw-container" style={{ paddingTop: 14, paddingBottom: 14, display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#718096", flexWrap: "wrap" }}>
          <Link href="/" style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>Home</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <span style={{ color: "#1a1a1a", fontWeight: 700 }}>All Categories</span>
        </div>
      </div>

      <main className="rw-main">
        <div style={{ marginBottom: 32 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: "#1a5c2a", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Farm Fresh & Daily Essentials
          </span>
          <h1 className="rw-page-title" style={{ fontSize: 32, fontWeight: 800, color: "#1a1a1a", marginTop: 4, marginBottom: 8 }}>
            Buy by Categories
          </h1>
          <p style={{ fontSize: 15, color: "#718096", maxWidth: 600, lineHeight: 1.5 }}>
            Browse through our wide selection of freshly harvested Rwandan produce, kitchen staples, alcohol, soft drinks, and household provisions.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="rw-categories-page-grid">
          {categories
            .filter((cat) => !cat.parentId)
            .map((cat) => {
            const count = products.filter((p) => p.categorySlug === cat.slug || p.category.toLowerCase() === cat.name.toLowerCase()).length;
            const subs = cat.subcategories && cat.subcategories.length > 0
              ? cat.subcategories
              : categories.filter((c) => c.parentId === cat.id);
            return (
              <div
                key={cat.id}
                style={{
                  background: "white",
                  borderRadius: 16,
                  border: "1.5px solid #ebebeb",
                  padding: "24px",
                  display: "flex",
                  gap: 20,
                  alignItems: "center",
                  transition: "all 0.2s ease",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#1a5c2a";
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.boxShadow = "0 10px 24px rgba(26,92,42,0.09)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#ebebeb";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 2px 6px rgba(0,0,0,0.03)";
                }}
              >
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: "50%",
                    background: cat.bg || "#f0fdf4",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    overflow: "hidden",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                >
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    width={82}
                    height={82}
                    style={{ objectFit: "cover" }}
                  />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 6, marginBottom: 4 }}>
                    <h2 style={{ fontSize: 18, fontWeight: 800, color: "#1a1a1a", margin: 0 }}>
                      {cat.name}
                    </h2>
                    <span
                      style={{
                        background: "#f0fdf4",
                        color: "#1a5c2a",
                        fontSize: 11,
                        fontWeight: 700,
                        padding: "3px 8px",
                        borderRadius: 20,
                      }}
                    >
                      {count} {count === 1 ? "Product" : "Products"}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: "#718096", lineHeight: 1.5, marginBottom: subs.length > 0 ? 12 : 16 }}>
                    {cat.description}
                  </p>
                  {subs.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                      {subs.map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/categories/${cat.slug}?sub=${sub.slug}`}
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#1a5c2a",
                            background: "#f0fdf4",
                            border: "1px solid #bbf7d0",
                            borderRadius: 999,
                            padding: "4px 10px",
                            textDecoration: "none",
                          }}
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                  <Link
                    href={`/categories/${cat.slug}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 13,
                      fontWeight: 700,
                      color: "#1a5c2a",
                      textDecoration: "none",
                    }}
                  >
                    Browse Category
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Kigali Delivery Notification Banner */}
        <div
          className="rw-card-pad"
          style={{
            background: "linear-gradient(135deg, #1a5c2a 0%, #2d8a3e 100%)",
            borderRadius: 16,
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 20,
          }}
        >
          <div>
            <h3 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 8px 0" }}>
              Can&apos;t find what you are looking for?
            </h3>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.85)", margin: 0, maxWidth: 500 }}>
              Search across our full inventory of over 100 fresh grocery items with same-day express delivery in Kigali.
            </p>
          </div>
          <Link
            href="/shop"
            style={{
              background: "#84cc16",
              color: "#1a1a1a",
              padding: "12px 28px",
              borderRadius: 50,
              fontSize: 14,
              fontWeight: 700,
              textDecoration: "none",
              boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
            }}
          >
            Explore Full Shop
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
