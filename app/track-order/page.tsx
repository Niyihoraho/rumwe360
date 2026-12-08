"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import Header from "../components/Header";
import Navbar from "../components/Navbar";
import TrustBadges from "../components/TrustBadges";
import Footer from "../components/Footer";
import { useStore, Order } from "../context/StoreContext";

function formatRWF(n: number) {
  return "RWF " + n.toLocaleString("en-US");
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("id") || "";
  const { orders, getOrder } = useStore();

  const [query, setQuery] = useState(initialId);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (initialId) {
      setIsSearching(true);
      getOrder(initialId).then((found) => {
        if (found) setCurrentOrder(found);
        setSearched(true);
        setIsSearching(false);
      });
    }
  }, [initialId, getOrder]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsSearching(true);
    const found = await getOrder(query);
    setCurrentOrder(found || null);
    setSearched(true);
    setIsSearching(false);
  };

  const getStepProgress = (status: Order["status"]) => {
    switch (status) {
      case "Pending":
      case "Confirmed":
        return 1;
      case "Processing":
        return 2;
      case "Out for Delivery":
        return 3;
      case "Delivered":
        return 4;
      default:
        return 1;
    }
  };

  const currentStep = currentOrder ? getStepProgress(currentOrder.status) : 1;

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "36px 24px", width: "100%" }}>
      <div style={{ textAlign: "center", marginBottom: 36 }}>
        <span style={{ fontSize: 12, fontWeight: 800, color: "#1a5c2a", textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Live Order Status
        </span>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: "#1a1a1a", margin: "6px 0 10px 0" }}>
          Track Your Delivery
        </h1>
        <p style={{ fontSize: 15, color: "#718096", maxWidth: 500, margin: "0 auto" }}>
          Enter your Rumwe360 order reference number (e.g. RW-89472615) or phone number to see live fulfillment updates.
        </p>
      </div>

      {/* Search Input Box */}
      <form
        onSubmit={handleSearch}
        style={{
          background: "white",
          borderRadius: 14,
          padding: "8px",
          border: "1.5px solid #e2e8f0",
          display: "flex",
          gap: 8,
          marginBottom: 20,
          boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
        }}
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter Order ID (e.g. RW-89472615) or Phone (+250 788...)"
          style={{
            flex: 1,
            height: 48,
            padding: "0 18px",
            border: "none",
            outline: "none",
            fontSize: 14,
            fontFamily: "inherit",
          }}
        />
        <button
          type="submit"
          disabled={isSearching}
          style={{
            background: isSearching ? "#64748b" : "#1a5c2a",
            color: "white",
            border: "none",
            borderRadius: 10,
            padding: "0 28px",
            fontSize: 14,
            fontWeight: 700,
            cursor: isSearching ? "not-allowed" : "pointer",
            fontFamily: "inherit",
            whiteSpace: "nowrap",
          }}
        >
          {isSearching ? "Searching..." : "Track Order"}
        </button>
      </form>

      {/* Suggested / Recent Orders */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 36 }}>
        <span style={{ fontSize: 12, color: "#718096" }}>Quick search test orders:</span>
        {orders.slice(0, 3).map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => {
              setQuery(o.id);
              setCurrentOrder(o);
              setSearched(true);
            }}
            style={{
              background: "#f0fdf4",
              border: "1px solid #d0ebd6",
              borderRadius: 6,
              padding: "4px 10px",
              fontSize: 12,
              fontWeight: 700,
              color: "#1a5c2a",
              cursor: "pointer",
            }}
          >
            {o.id} ({o.status})
          </button>
        ))}
      </div>

      {/* Result Display */}
      {searched && !currentOrder && (
        <div style={{ background: "white", borderRadius: 16, border: "1.5px solid #ebebeb", padding: "48px 24px", textAlign: "center" }}>
          <p style={{ fontSize: 18, fontWeight: 700, color: "#1a1a1a", marginBottom: 8 }}>
            No order found matching &quot;{query}&quot;
          </p>
          <p style={{ fontSize: 14, color: "#718096" }}>
            Please check your order confirmation email or receipt and try again.
          </p>
        </div>
      )}

      {currentOrder && (
        <div style={{ background: "white", borderRadius: 18, border: "1.5px solid #ebebeb", padding: "36px", boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16, borderBottom: "1.5px solid #f0f0f0", paddingBottom: 24, marginBottom: 28 }}>
            <div>
              <span style={{ fontSize: 12, color: "#718096", textTransform: "uppercase", fontWeight: 700 }}>
                Order Number
              </span>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: "#1a5c2a", margin: "2px 0 0 0" }}>
                {currentOrder.id}
              </h2>
              <p style={{ fontSize: 13, color: "#718096", margin: "4px 0 0 0" }}>
                Placed on {currentOrder.createdAt}
              </p>
            </div>

            <div style={{ textAlign: "right" }}>
              <span
                style={{
                  display: "inline-block",
                  background:
                    currentOrder.status === "Delivered"
                      ? "#84cc16"
                      : currentOrder.status === "Out for Delivery"
                      ? "#3b82f6"
                      : "#1a5c2a",
                  color: currentOrder.status === "Delivered" ? "#1a1a1a" : "white",
                  fontSize: 13,
                  fontWeight: 800,
                  padding: "6px 14px",
                  borderRadius: 20,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                {currentOrder.status}
              </span>
              <p style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a", margin: "6px 0 0 0" }}>
                Payment: {currentOrder.paymentStatus} ({currentOrder.paymentMethod.toUpperCase()})
              </p>
            </div>
          </div>

          {/* Stepper Progress */}
          <div style={{ marginBottom: 36 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, position: "relative" }}>
              {[
                { step: 1, title: "Order Placed", desc: "Confirmed" },
                { step: 2, title: "Packing", desc: "Quality Inspected" },
                { step: 3, title: "Out for Delivery", desc: "With Courier" },
                { step: 4, title: "Delivered", desc: "Completed" },
              ].map((s) => {
                const isPassed = currentStep >= s.step;
                const isCurrent = currentStep === s.step;

                return (
                  <div key={s.step} style={{ textAlign: "center" }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: "50%",
                        background: isPassed ? "#1a5c2a" : "#f1f5f9",
                        color: isPassed ? "white" : "#94a3b8",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 8px auto",
                        fontWeight: 800,
                        fontSize: 14,
                        border: isCurrent ? "3px solid #84cc16" : "none",
                      }}
                    >
                      {isPassed ? "✓" : s.step}
                    </div>
                    <p style={{ fontSize: 13, fontWeight: isCurrent ? 800 : 600, color: "#1a1a1a", margin: "0 0 2px 0" }}>
                      {s.title}
                    </p>
                    <p style={{ fontSize: 11, color: "#718096", margin: 0 }}>
                      {s.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Updates Log */}
          <div style={{ background: "#f8f9fa", borderRadius: 12, padding: "20px", marginBottom: 28, border: "1px solid #e2e8f0" }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, color: "#1a1a1a", marginBottom: 14 }}>
              Tracking History
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {currentOrder.trackingUpdates.map((u, i) => (
                <div key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#1a5c2a", marginTop: 6, flexShrink: 0 }} />
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a", margin: "0 0 2px 0" }}>
                      {u.title} <span style={{ fontSize: 11, color: "#718096", fontWeight: 500 }}>({u.time})</span>
                    </p>
                    <p style={{ fontSize: 12, color: "#4a5568", margin: 0 }}>{u.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery & Items Details */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            <div>
              <h3 style={{ fontSize: 14, fontWeight: 800, color: "#1a1a1a", marginBottom: 10 }}>
                Delivery Address
              </h3>
              <p style={{ fontSize: 13, color: "#4a5568", lineHeight: 1.5, margin: 0 }}>
                <strong>{currentOrder.customer.firstName} {currentOrder.customer.lastName}</strong><br />
                {currentOrder.customer.address}<br />
                {currentOrder.customer.district}, Kigali<br />
                Phone: {currentOrder.customer.phone}
              </p>
            </div>

            <div>
              <h3 style={{ fontSize: 14, fontWeight: 800, color: "#1a1a1a", marginBottom: 10 }}>
                Items Ordered ({currentOrder.items.length})
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {currentOrder.items.map((item, idx) => (
                  <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#4a5568" }}>
                    <span>{item.qty}× {item.name}</span>
                    <span style={{ fontWeight: 700 }}>{formatRWF(item.price * item.qty)}</span>
                  </div>
                ))}
                <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: 8, display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 800, color: "#1a5c2a" }}>
                  <span>Total Amount</span>
                  <span>{formatRWF(currentOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#f9f9f7" }}>
      <Header />
      <Navbar />

      {/* Breadcrumb */}
      <div style={{ background: "white", borderBottom: "1px solid #ebebeb" }}>
        <div style={{ maxWidth: 1320, margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#718096" }}>
          <Link href="/" style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>Home</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <span style={{ color: "#1a1a1a", fontWeight: 700 }}>Track Order</span>
        </div>
      </div>

      <main style={{ flex: 1 }}>
        <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading Order Tracker...</div>}>
          <TrackOrderContent />
        </Suspense>
      </main>

      <TrustBadges />
      <Footer />
    </div>
  );
}
