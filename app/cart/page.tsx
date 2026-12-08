"use client";

import Image from "next/image";
import Link from "next/link";
import Header from "../components/Header";
import Navbar from "../components/Navbar";
import TrustBadges from "../components/TrustBadges";
import Footer from "../components/Footer";
import { useStore } from "../context/StoreContext";

function formatRWF(n: number) {
  return "RWF " + n.toLocaleString("en-US");
}

export default function CartPage() {
  const { cart, updateQty, removeItem, subtotal } = useStore();
  const deliveryFee = subtotal > 10000 ? 0 : cart.length > 0 ? 1500 : 0;
  const total = subtotal + deliveryFee;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#f9f9f7" }}>
      <Header />
      <Navbar />

      {/* Breadcrumb */}
      <div style={{ background: "white", borderBottom: "1px solid #ebebeb" }}>
        <div style={{ maxWidth: 1320, margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#888" }}>
          <Link href="/" style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>Home</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <span style={{ color: "#1a1a1a", fontWeight: 700 }}>Shopping Cart</span>
        </div>
      </div>

      <main style={{ flex: 1, maxWidth: 1320, margin: "0 auto", padding: "36px 24px", width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "#1a1a1a", margin: 0 }}>
            Shopping Cart <span style={{ fontSize: 16, fontWeight: 500, color: "#888" }}>({cart.length} {cart.length === 1 ? "item" : "items"})</span>
          </h1>
          <Link href="/shop" style={{ fontSize: 14, color: "#1a5c2a", textDecoration: "none", fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            Continue Shopping
          </Link>
        </div>

        {cart.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 24px", background: "white", borderRadius: 16, border: "1.5px solid #ebebeb" }}>
            <div style={{ width: 80, height: 80, borderRadius: "50%", background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#1a5c2a" strokeWidth="1.8">
                <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: "#1a1a1a", marginBottom: 10 }}>Your cart is empty</h2>
            <p style={{ color: "#718096", fontSize: 15, marginBottom: 28 }}>Looks like you haven&apos;t added any fresh groceries to your cart yet.</p>
            <Link href="/shop" style={{ display: "inline-block", padding: "13px 32px", background: "#1a5c2a", color: "white", borderRadius: 10, textDecoration: "none", fontWeight: 700, fontSize: 15 }}>
              Browse Fresh Products
            </Link>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 32, alignItems: "start" }}>
            {/* Items */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Header row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 140px 120px 100px 40px", gap: 16, padding: "0 20px 8px", fontSize: 12, fontWeight: 700, color: "#718096", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                <span>Product</span>
                <span style={{ textAlign: "center" }}>Quantity</span>
                <span style={{ textAlign: "right" }}>Unit Price</span>
                <span style={{ textAlign: "right" }}>Total</span>
                <span />
              </div>

              {cart.map((item) => (
                <div
                  key={item.id}
                  style={{
                    background: "white",
                    borderRadius: 14,
                    padding: "18px 20px",
                    display: "grid",
                    gridTemplateColumns: "1fr 140px 120px 100px 40px",
                    gap: 16,
                    alignItems: "center",
                    border: "1.5px solid #ebebeb",
                  }}
                >
                  {/* Product Info */}
                  <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                    <Link href={`/product/${item.id}`} style={{ width: 72, height: 72, borderRadius: 10, overflow: "hidden", flexShrink: 0, background: "#f8f9fa", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Image src={item.image} alt={item.name} width={64} height={64} style={{ objectFit: "contain" }} />
                    </Link>
                    <div>
                      <Link href={`/product/${item.id}`} style={{ fontSize: 14, fontWeight: 700, color: "#1a1a1a", textDecoration: "none", display: "block", marginBottom: 4 }}>
                        {item.name}
                      </Link>
                      <span style={{ fontSize: 11, color: "#2d8a3e", fontWeight: 700, background: "#f0fdf4", padding: "2px 6px", borderRadius: 4 }}>
                        Fresh & Ready
                      </span>
                    </div>
                  </div>

                  {/* Qty controls */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", border: "1.5px solid #e2e8f0", borderRadius: 8, overflow: "hidden" }}>
                      <button
                        onClick={() => updateQty(item.id, item.qty - 1)}
                        style={{ width: 34, height: 34, background: "white", border: "none", cursor: "pointer", fontSize: 16, fontWeight: 700, color: "#555" }}
                      >
                        −
                      </button>
                      <span style={{ width: 36, textAlign: "center", fontSize: 14, fontWeight: 700, color: "#1a1a1a" }}>
                        {item.qty}
                      </span>
                      <button
                        onClick={() => updateQty(item.id, item.qty + 1)}
                        style={{ width: 34, height: 34, background: "white", border: "none", cursor: "pointer", fontSize: 16, fontWeight: 700, color: "#555" }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Unit price */}
                  <p style={{ textAlign: "right", fontSize: 13, color: "#718096", fontWeight: 600, margin: 0 }}>
                    {item.priceDisplay}
                  </p>

                  {/* Total */}
                  <p style={{ textAlign: "right", fontSize: 15, fontWeight: 800, color: "#1a5c2a", margin: 0 }}>
                    {formatRWF(item.price * item.qty)}
                  </p>

                  {/* Remove */}
                  <button
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove item"
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#a0aec0", display: "flex", alignItems: "center", justifyContent: "center", padding: 4, borderRadius: 6, transition: "color 0.2s" }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#e53e3e")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "#a0aec0")}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" /></svg>
                  </button>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div style={{ background: "white", borderRadius: 16, padding: "28px", border: "1.5px solid #ebebeb", position: "sticky", top: 96 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: "#1a1a1a", margin: "0 0 20px 0" }}>
                Order Summary
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#4a5568" }}>
                  <span>Subtotal ({cart.reduce((s, i) => s + i.qty, 0)} items)</span>
                  <span style={{ fontWeight: 700, color: "#1a1a1a" }}>{formatRWF(subtotal)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#4a5568" }}>
                  <span>Delivery to Kigali</span>
                  <span style={{ fontWeight: 700, color: deliveryFee === 0 ? "#1a5c2a" : "#1a1a1a" }}>
                    {deliveryFee === 0 ? "FREE" : formatRWF(deliveryFee)}
                  </span>
                </div>
                {subtotal > 0 && deliveryFee > 0 && (
                  <div style={{ background: "#f0fdf4", border: "1px solid #d0ebd6", borderRadius: 8, padding: "10px 12px", fontSize: 12, color: "#1a5c2a", fontWeight: 600 }}>
                    🎁 Add {formatRWF(10000 - subtotal)} more to enjoy FREE delivery!
                  </div>
                )}
              </div>

              <div style={{ borderTop: "1.5px solid #f0f0f0", paddingTop: 16, display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800, color: "#1a1a1a", marginBottom: 24 }}>
                <span>Total</span>
                <span style={{ color: "#1a5c2a" }}>{formatRWF(total)}</span>
              </div>

              <Link
                href="/checkout"
                id="checkout-page-btn"
                style={{
                  display: "block",
                  width: "100%",
                  padding: "15px",
                  background: "#1a5c2a",
                  color: "white",
                  borderRadius: 12,
                  fontSize: 16,
                  fontWeight: 800,
                  textAlign: "center",
                  textDecoration: "none",
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#2d8a3e")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#1a5c2a")}
              >
                Proceed to Checkout →
              </Link>

              <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z", text: "Secure MoMo & SSL Encrypted Checkout" },
                  { icon: "M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3M9 11h14v10H9z", text: "Same-day delivery across Kigali" },
                ].map((b, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12, color: "#718096" }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1a5c2a" strokeWidth="2"><path d={b.icon} /></svg>
                    {b.text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <TrustBadges />
      <Footer />
    </div>
  );
}
