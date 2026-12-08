"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Header from "../../components/Header";
import Navbar from "../../components/Navbar";
import TrustBadges from "../../components/TrustBadges";
import Footer from "../../components/Footer";
import { useStore, Product } from "../../context/StoreContext";

function StarRating({ rating }: { rating: number }) {
  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 20 20" fill={i <= Math.floor(rating) ? "#f59e0b" : "#d1d5db"}>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
}

export default function SingleProductPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params?.id);
  const { products, addToCart, toggleWishlist, isWishlisted, isLoading } = useStore();

  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<"desc" | "delivery" | "origin">("desc");
  const [fetchedProduct, setFetchedProduct] = useState<Product | null>(null);
  const [fetching, setFetching] = useState(false);

  // Match from store or fallback to fetched
  const product = products.find((p) => p.id === id) || fetchedProduct;

  useEffect(() => {
    if (!product && id && !isLoading) {
      setFetching(true);
      fetch(`/api/products/${id}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.product) {
            setFetchedProduct({
              ...data.product,
              category: data.product.category || data.product.categoryName || "General",
              categoryName: data.product.categoryName || data.product.category,
            });
          }
        })
        .catch(() => {})
        .finally(() => setFetching(false));
    }
  }, [id, product, isLoading]);

  const inWishlist = isWishlisted(product?.id || 0);

  const relatedProducts = product
    ? products
        .filter((p) => p.id !== product.id && (p.categorySlug === product.categorySlug || p.category === product.category))
        .slice(0, 4)
    : [];

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, qty);
    router.push("/checkout");
  };

  if (isLoading || fetching) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <Header />
        <Navbar />
        <div style={{ padding: "100px 24px", textAlign: "center", color: "#64748b" }}>
          <div style={{ display: "inline-block", width: 36, height: 36, border: "3px solid #e2e8f0", borderTopColor: "#1a5c2a", borderRadius: "50%", animation: "spin 0.8s linear infinite", marginBottom: 16 }} />
          <p style={{ fontWeight: 600 }}>Loading product details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <Header />
        <Navbar />
        <div style={{ padding: "80px 24px", textAlign: "center" }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", marginBottom: 8 }}>Product Not Found</h2>
          <p style={{ color: "#64748b", marginBottom: 20 }}>The grocery item you requested could not be located in our catalog.</p>
          <Link href="/shop" style={{ display: "inline-block", padding: "10px 24px", background: "#1a5c2a", color: "white", borderRadius: 8, fontWeight: 700, textDecoration: "none" }}>
            Return to Shop
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#fbfbfa" }}>
      <Header />
      <Navbar />

      {/* Breadcrumb */}
      <div style={{ background: "white", borderBottom: "1px solid #ebebeb" }}>
        <div style={{ maxWidth: 1320, margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#718096" }}>
          <Link href="/" style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>Home</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <Link href="/shop" style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>Shop</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <Link href={`/categories/${product.categorySlug}`} style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>{product.category}</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <span style={{ color: "#1a1a1a", fontWeight: 700 }}>{product.name}</span>
        </div>
      </div>

      <main style={{ flex: 1, maxWidth: 1320, margin: "0 auto", padding: "36px 24px", width: "100%" }}>
        {/* Product Details Section */}
        <div
          style={{
            background: "white",
            borderRadius: 18,
            border: "1.5px solid #ebebeb",
            padding: "36px",
            display: "grid",
            gridTemplateColumns: "1fr 1.2fr",
            gap: 48,
            marginBottom: 48,
            boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
          }}
        >
          {/* Left Column: Image */}
          <div>
            <div
              style={{
                position: "relative",
                background: product.bg || "#f8f9fa",
                borderRadius: 16,
                padding: "40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 400,
                border: "1px solid #f0f0f0",
              }}
            >
              {product.fresh && (
                <span
                  style={{
                    position: "absolute",
                    top: 18,
                    left: 18,
                    background: "#1a5c2a",
                    color: "white",
                    fontSize: 11,
                    fontWeight: 800,
                    padding: "4px 10px",
                    borderRadius: 6,
                    letterSpacing: "0.04em",
                  }}
                >
                  100% FRESH
                </span>
              )}
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Wishlist"
                style={{
                  position: "absolute",
                  top: 18,
                  right: 18,
                  background: "white",
                  border: "none",
                  borderRadius: "50%",
                  width: 36,
                  height: 36,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}
              >
                <svg
                  width="18"
                  height="18"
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
                width={300}
                height={300}
                priority
                style={{ objectFit: "contain", maxHeight: 320, width: "auto" }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 18 }}>
              {[
                { title: "Direct Sourced", desc: product.origin },
                { title: "Stock Status", desc: product.inStock ? "Available Today" : "Restocking" },
                { title: "Unit Packaging", desc: product.unit },
              ].map((item, i) => (
                <div key={i} style={{ background: "#f8f9fa", borderRadius: 10, padding: "12px", textAlign: "center" }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: "#718096", margin: "0 0 2px 0" }}>{item.title}</p>
                  <p style={{ fontSize: 12, fontWeight: 600, color: "#1a1a1a", margin: 0 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Product Info & Actions */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ marginBottom: 12 }}>
              <Link
                href={`/categories/${product.categorySlug}`}
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#1a5c2a",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  textDecoration: "none",
                }}
              >
                {product.category}
              </Link>
              <h1 style={{ fontSize: 30, fontWeight: 800, color: "#1a1a1a", margin: "6px 0 10px 0", lineHeight: 1.25 }}>
                {product.name}
              </h1>

              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <StarRating rating={product.rating} />
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a" }}>{product.rating}</span>
                </div>
                <span style={{ color: "#cbd5e0" }}>•</span>
                <span style={{ fontSize: 13, color: "#718096" }}>{product.reviews} customer reviews</span>
                <span style={{ color: "#cbd5e0" }}>•</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#2d8a3e", background: "#f0fdf4", padding: "2px 8px", borderRadius: 4 }}>
                  In Stock ({product.stockCount} available)
                </span>
              </div>
            </div>

            {/* Price */}
            <div style={{ borderTop: "1px solid #f0f0f0", borderBottom: "1px solid #f0f0f0", padding: "16px 0", margin: "14px 0 20px 0" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 32, fontWeight: 800, color: "#1a5c2a" }}>
                  {product.priceDisplay}
                </span>
                <span style={{ fontSize: 14, color: "#718096" }}>
                  / {product.unit}
                </span>
              </div>
            </div>

            <p style={{ fontSize: 15, color: "#4a5568", lineHeight: 1.6, margin: "0 0 24px 0" }}>
              {product.description}
            </p>

            {/* Quantity Selector & Add to Cart */}
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", border: "1.5px solid #e2e8f0", borderRadius: 10, overflow: "hidden", background: "#f8f9fa" }}>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  style={{ width: 42, height: 44, background: "none", border: "none", fontSize: 18, fontWeight: 700, cursor: "pointer", color: "#4a5568" }}
                >
                  −
                </button>
                <span style={{ width: 44, textAlign: "center", fontSize: 15, fontWeight: 700, color: "#1a1a1a" }}>
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  style={{ width: 42, height: 44, background: "none", border: "none", fontSize: 18, fontWeight: 700, cursor: "pointer", color: "#4a5568" }}
                >
                  +
                </button>
              </div>

              <button
                type="button"
                id="single-page-add-to-cart"
                onClick={handleAddToCart}
                style={{
                  flex: 1,
                  height: 46,
                  padding: "0 24px",
                  background: added ? "#2d8a3e" : "#1a5c2a",
                  color: "white",
                  border: "none",
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  transition: "background 0.2s",
                }}
              >
                {added ? (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M20 6L9 17l-5-5" /></svg>
                    Added to Cart!
                  </>
                ) : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                      <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                    </svg>
                    Add to Cart
                  </>
                )}
              </button>

              <button
                type="button"
                id="single-page-buy-now"
                onClick={handleBuyNow}
                style={{
                  height: 46,
                  padding: "0 28px",
                  background: "#84cc16",
                  color: "#1a1a1a",
                  border: "none",
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 800,
                  cursor: "pointer",
                  transition: "background 0.2s",
                }}
              >
                Buy Now
              </button>
            </div>

            {/* Kigali Delivery & Service Details */}
            <div
              style={{
                marginTop: "auto",
                background: "#f0fdf4",
                border: "1px solid #d0ebd6",
                borderRadius: 12,
                padding: "18px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1a5c2a" strokeWidth="2"><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3M9 11h14v10H9z" /></svg>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a", margin: 0 }}>Same-day Delivery in Kigali</p>
                  <p style={{ fontSize: 12, color: "#4a5568", margin: 0 }}>Order before 2:00 PM for same-day delivery to Gasabo, Kicukiro & Nyarugenge.</p>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1a5c2a" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a", margin: 0 }}>Pay with MTN MoMo, Airtel or Cash</p>
                  <p style={{ fontSize: 12, color: "#4a5568", margin: 0 }}>Pay easily online or upon delivery inspection.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabbed Specs & Details */}
        <div style={{ background: "white", borderRadius: 16, border: "1.5px solid #ebebeb", padding: "28px", marginBottom: 48 }}>
          <div style={{ display: "flex", gap: 24, borderBottom: "1.5px solid #f0f0f0", marginBottom: 24 }}>
            {[
              { id: "desc", label: "Full Description" },
              { id: "origin", label: "Farm Origin & Freshness" },
              { id: "delivery", label: "Kigali Delivery Information" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                style={{
                  background: "none",
                  border: "none",
                  borderBottom: activeTab === t.id ? "3px solid #1a5c2a" : "3px solid transparent",
                  padding: "0 0 12px 0",
                  fontSize: 15,
                  fontWeight: activeTab === t.id ? 800 : 600,
                  color: activeTab === t.id ? "#1a5c2a" : "#718096",
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === "desc" && (
            <div style={{ fontSize: 14, color: "#4a5568", lineHeight: 1.8 }}>
              <p>{product.description}</p>
              <p>
                Each item is thoroughly quality-checked before packing. We partner directly with Rwandan agricultural cooperatives to support local farming families while delivering premium quality groceries to your household.
              </p>
            </div>
          )}

          {activeTab === "origin" && (
            <div style={{ fontSize: 14, color: "#4a5568", lineHeight: 1.8 }}>
              <p><strong>Harvest Origin:</strong> {product.origin}</p>
              <p><strong>Cold Chain Protection:</strong> Packed in food-grade, ventilated containers to maintain peak crispness and nutrient integrity during transit.</p>
              <p><strong>Guaranteed Quality:</strong> If any item does not meet your quality standards upon delivery, our courier will replace it immediately.</p>
            </div>
          )}

          {activeTab === "delivery" && (
            <div style={{ fontSize: 14, color: "#4a5568", lineHeight: 1.8 }}>
              <p><strong>Standard Kigali Delivery:</strong> RWF 1,500 (Free on all orders over RWF 10,000).</p>
              <p><strong>Express Delivery:</strong> RWF 3,000 for guaranteed 90-minute priority dispatch.</p>
              <p><strong>Coverage Areas:</strong> Kimironko, Remera, Kacyiru, Gisozi, Nyarutarama, Kibagabaga, Kicukiro, Kanombe, Niboye, Kiyovu, Nyamirambo and surrounding Kigali sectors.</p>
            </div>
          )}
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: "#1a1a1a", marginBottom: 20 }}>
              Customers Also Bought
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 18 }}>
              {relatedProducts.map((p) => (
                <div
                  key={p.id}
                  style={{
                    background: "white",
                    borderRadius: 14,
                    border: "1.5px solid #ebebeb",
                    padding: "16px",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Link href={`/product/${p.id}`} style={{ textAlign: "center", marginBottom: 12 }}>
                    <Image src={p.image} alt={p.name} width={120} height={120} style={{ objectFit: "contain" }} />
                  </Link>
                  <Link href={`/product/${p.id}`} style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a", textDecoration: "none", marginBottom: 4 }}>
                    {p.name}
                  </Link>
                  <p style={{ fontSize: 14, fontWeight: 800, color: "#1a5c2a", margin: "0 0 10px 0" }}>{p.priceDisplay}</p>
                  <button
                    type="button"
                    onClick={() => addToCart(p, 1)}
                    style={{
                      marginTop: "auto",
                      padding: "8px",
                      background: "#1a5c2a",
                      color: "white",
                      border: "none",
                      borderRadius: 6,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <TrustBadges />
      <Footer />
    </div>
  );
}
