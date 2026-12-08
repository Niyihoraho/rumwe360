"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Header from "./components/Header";
import Navbar from "./components/Navbar";
import TrustBadges from "./components/TrustBadges";
import Footer from "./components/Footer";
import { useStore, Product } from "./context/StoreContext";

function HeroSection() {
  return (
    <section style={{ maxWidth: 1320, margin: "24px auto 36px", padding: "0 24px" }} aria-label="Hero Section">
      <div
        style={{
          position: "relative",
          borderRadius: 14,
          overflow: "hidden",
          minHeight: 360,
          background: "#0e3d1a",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Image
          src="/image/banner-image-2.jpeg"
          alt="Fresh Rwandan Produce"
          fill
          priority
          style={{ objectFit: "cover", objectPosition: "center right" }}
          sizes="(max-width:1320px) 100vw, 1320px"
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, rgba(14,50,22,0.94) 0%, rgba(14,50,22,0.85) 50%, rgba(14,50,22,0.3) 80%, transparent 100%)",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 10,
            padding: "48px 56px",
            maxWidth: 580,
          }}
        >
          <p
            style={{
              fontSize: 12,
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "#84cc16",
              margin: "0 0 10px 0",
            }}
          >
            Fresh Grocery Express • Kigali
          </p>
          <h1
            style={{
              fontSize: 36,
              fontWeight: 800,
              lineHeight: 1.2,
              color: "#ffffff",
              margin: "0 0 14px 0",
              letterSpacing: "-0.02em",
            }}
          >
            Farm-Fresh Produce & Daily Essentials
          </h1>
          <p
            style={{
              color: "rgba(255,255,255,0.85)",
              fontSize: 15,
              lineHeight: 1.6,
              margin: "0 0 24px 0",
              maxWidth: 480,
            }}
          >
            Sourced daily from Rwandan farmers. Delivered straight to your home across Kigali with MTN Mobile Money or card checkout.
          </p>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Link
              href="/shop"
              style={{
                display: "inline-block",
                background: "#84cc16",
                color: "#0e3d1a",
                fontWeight: 800,
                fontSize: 14,
                padding: "12px 26px",
                borderRadius: 8,
                textDecoration: "none",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#9ae62e")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "#84cc16")}
            >
              Shop Fresh Catalog
            </Link>
            <Link
              href="/categories"
              style={{
                display: "inline-block",
                color: "#ffffff",
                fontSize: 14,
                fontWeight: 600,
                textDecoration: "none",
                padding: "11px 20px",
                borderRadius: 8,
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              View Categories
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function PopularCategories() {
  const { categories } = useStore();

  return (
    <section style={{ maxWidth: 1320, margin: "0 auto 44px", padding: "0 24px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: 0, letterSpacing: "-0.01em" }}>
            Categories
          </h2>
          <p style={{ fontSize: 13, color: "#64748b", margin: "3px 0 0 0" }}>
            Select a grocery department to browse inventory
          </p>
        </div>
        <Link
          href="/categories"
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: "#1a5c2a",
            textDecoration: "none",
          }}
        >
          All Categories ({categories.length})
        </Link>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 16 }}>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.slug}`}
            style={{
              textDecoration: "none",
              background: "#ffffff",
              borderRadius: 12,
              padding: "20px 14px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
              border: "1.5px solid #e2e8f0",
              transition: "border-color 0.15s, box-shadow 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#1a5c2a";
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.05)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                overflow: "hidden",
                background: "#f8fafc",
                position: "relative",
              }}
            >
              <Image
                src={cat.image}
                alt={cat.name}
                width={72}
                height={72}
                style={{ objectFit: "cover", width: "100%", height: "100%" }}
              />
            </div>
            <div style={{ textAlign: "center" }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", margin: "0 0 2px 0", lineHeight: 1.3 }}>
                {cat.name}
              </p>
              {cat.itemCount !== undefined && (
                <span style={{ fontSize: 11, color: "#64748b" }}>
                  {cat.itemCount} items
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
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
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div
      id={`product-${product.id}`}
      style={{
        background: "#ffffff",
        borderRadius: 12,
        border: "1.5px solid #e2e8f0",
        overflow: "hidden",
        transition: "border-color 0.15s, box-shadow 0.15s",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "#cbd5e1";
        e.currentTarget.style.boxShadow = "0 6px 16px rgba(0,0,0,0.05)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "#e2e8f0";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {/* Product Image */}
      <Link
        href={`/product/${product.id}`}
        style={{
          position: "relative",
          background: "#f8fafc",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 180,
          textDecoration: "none",
        }}
      >
        <button
          type="button"
          id={`wishlist-${product.id}`}
          aria-label={inWishlist ? "Saved" : "Save item"}
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            background: "white",
            border: "1px solid #e2e8f0",
            borderRadius: 6,
            padding: "4px 8px",
            fontSize: 11,
            fontWeight: 700,
            color: inWishlist ? "#dc2626" : "#64748b",
            cursor: "pointer",
            zIndex: 2,
          }}
        >
          {inWishlist ? "Saved" : "Save"}
        </button>

        <Image
          src={product.image}
          alt={product.name}
          width={130}
          height={130}
          style={{ objectFit: "contain" }}
        />
      </Link>

      {/* Details */}
      <div style={{ padding: "14px", flex: 1, display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 600, marginBottom: 4 }}>
          {product.category}
        </span>
        <Link
          href={`/product/${product.id}`}
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: "#0f172a",
            textDecoration: "none",
            lineHeight: 1.35,
            marginBottom: 6,
          }}
        >
          {product.name}
        </Link>
        <p style={{ fontSize: 16, fontWeight: 800, color: "#1a5c2a", margin: "0 0 4px 0" }}>
          {product.priceDisplay}
        </p>
        <p style={{ fontSize: 11, color: "#64748b", margin: "0 0 12px 0" }}>
          {product.unit}
        </p>

        <button
          type="button"
          id={`add-to-cart-${product.id}`}
          onClick={handleAdd}
          style={{
            marginTop: "auto",
            width: "100%",
            height: 38,
            background: justAdded ? "#14532d" : "#1a5c2a",
            color: "white",
            border: "none",
            borderRadius: 6,
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
            fontFamily: "inherit",
            transition: "background 0.15s",
          }}
          onMouseEnter={(e) => {
            if (!justAdded) e.currentTarget.style.background = "#144820";
          }}
          onMouseLeave={(e) => {
            if (!justAdded) e.currentTarget.style.background = "#1a5c2a";
          }}
        >
          {justAdded ? "Added to Cart" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}

function FeaturedProducts() {
  const { products } = useStore();

  return (
    <section id="featured-products" style={{ maxWidth: 1320, margin: "0 auto 48px", padding: "0 24px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: 0, letterSpacing: "-0.01em" }}>
            Fresh Daily Produce & Staples
          </h2>
          <p style={{ fontSize: 13, color: "#64748b", margin: "3px 0 0 0" }}>
            Handpicked produce, cooking essentials, and dairy in Kigali
          </p>
        </div>
        <Link
          href="/shop"
          id="view-all-products"
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: "#1a5c2a",
            textDecoration: "none",
          }}
        >
          View All Products →
        </Link>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
          gap: 18,
        }}
      >
        {products.slice(0, 10).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#fbfbfa" }}>
      <Header />
      <Navbar />
      <main style={{ flex: 1 }}>
        <HeroSection />
        <PopularCategories />
        <FeaturedProducts />
      </main>
      <TrustBadges />
      <Footer />
    </div>
  );
}
