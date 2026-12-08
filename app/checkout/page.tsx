"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "../components/Header";
import Navbar from "../components/Navbar";
import TrustBadges from "../components/TrustBadges";
import Footer from "../components/Footer";
import { useStore, Order } from "../context/StoreContext";

type Step = "review" | "delivery" | "payment" | "confirmation";

function formatRWF(n: number) {
  return "RWF " + n.toLocaleString("en-US");
}

export default function CheckoutPage() {
  const { cart, subtotal, placeOrder } = useStore();
  const router = useRouter();

  const [step, setStep] = useState<Step>("review");
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);

  const [shipping, setShipping] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "Kigali",
    district: "Gasabo",
    sector: "Kimironko",
    deliveryNote: "",
    method: "standard",
  });

  const [payment, setPayment] = useState({
    method: "momo",
    momoNumber: "",
    momoRef: "",
    agreedToTerms: true,
    alreadyPaid: true,
  });

  const [copiedCode, setCopiedCode] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const deliveryFee = shipping.method === "express" ? 3000 : subtotal > 10000 ? 0 : 1500;
  const total = subtotal + deliveryFee;

  // Sync MoMo number when shipping phone changes
  useEffect(() => {
    if (shipping.phone && !payment.momoNumber) {
      setPayment((p) => ({ ...p, momoNumber: shipping.phone }));
    }
  }, [shipping.phone, payment.momoNumber]);

  // Redirect if cart is empty and order not placed yet
  useEffect(() => {
    if (cart.length === 0 && step !== "confirmation") {
      router.push("/cart");
    }
  }, [cart.length, step, router]);

  const validateDelivery = () => {
    const e: Record<string, string> = {};
    if (!shipping.firstName.trim()) e.firstName = "First name is required";
    if (!shipping.lastName.trim()) e.lastName = "Last name is required";
    if (!shipping.email.includes("@")) e.email = "Valid email is required";
    if (shipping.phone.length < 10) e.phone = "Valid Rwanda phone number (e.g. 0788123456) required";
    if (!shipping.address.trim()) e.address = "Street address or house number is required";
    if (!shipping.district) e.district = "Please select a district in Kigali";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePayment = () => {
    const e: Record<string, string> = {};
    if (!payment.agreedToTerms) {
      e.terms = "You must agree to the Refund and Return Policy terms and conditions to continue";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const copyMomoCode = () => {
    navigator.clipboard.writeText("*182*8*1*53533#");
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handlePlaceOrder = async () => {
    if (!validatePayment()) return;
    setIsPlacing(true);

    try {
      const payerInfo = payment.momoNumber ? `Payer: ${payment.momoNumber}` : `Phone: ${shipping.phone}`;
      const refInfo = payment.momoRef ? ` | MoMo TxID: ${payment.momoRef.trim()}` : "";
      const finalNote = shipping.deliveryNote
        ? `${shipping.deliveryNote} [MomoPay 53533 (${payerInfo}${refInfo})]`
        : `[MomoPay 53533 (${payerInfo}${refInfo})]`;

      const newOrder = await placeOrder({
        customer: {
          firstName: shipping.firstName,
          lastName: shipping.lastName,
          email: shipping.email,
          phone: shipping.phone,
          address: `${shipping.address}, ${shipping.sector}`,
          city: shipping.city,
          district: shipping.district,
          deliveryNote: finalNote,
        },
        items: cart.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          qty: i.qty,
          image: i.image,
        })),
        subtotal,
        deliveryFee,
        total,
        paymentMethod: "MomoPay (53533 - Inzovu Supermarket)",
        paymentStatus: "Paid",
      });

      setCreatedOrder(newOrder);
      setStep("confirmation");
    } catch (err: any) {
      alert("Failed to place order: " + (err.message || "Please try again."));
    } finally {
      setIsPlacing(false);
    }
  };

  const steps: { key: Step; label: string; num: number }[] = [
    { key: "review", label: "Review Items", num: 1 },
    { key: "delivery", label: "Delivery Details", num: 2 },
    { key: "payment", label: "Payment", num: 3 },
  ];

  const inp = (err?: boolean): React.CSSProperties => ({
    width: "100%",
    height: 44,
    padding: "0 14px",
    border: `1.5px solid ${err ? "#e53e3e" : "#e2e8f0"}`,
    borderRadius: 8,
    fontSize: 13,
    outline: "none",
    fontFamily: "inherit",
    color: "#1a1a1a",
    background: "#fafafa",
  });

  const lbl: React.CSSProperties = {
    fontSize: 12,
    fontWeight: 700,
    color: "#334155",
    marginBottom: 6,
    display: "block",
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#f9f9f7" }}>
      <Header />
      <Navbar />

      {/* Breadcrumb */}
      <div style={{ background: "white", borderBottom: "1px solid #ebebeb" }}>
        <div style={{ maxWidth: 1320, margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#888" }}>
          <Link href="/" style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>Home</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <Link href="/cart" style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>Cart</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <span style={{ color: "#1a1a1a", fontWeight: 700 }}>Checkout</span>
        </div>
      </div>

      <main style={{ flex: 1, maxWidth: 1320, margin: "0 auto", padding: "36px 24px", width: "100%" }}>
        {step !== "confirmation" && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 36, gap: 12 }}>
            {steps.map((s, idx) => {
              const isActive = step === s.key;
              const isPast =
                (step === "delivery" && s.key === "review") ||
                (step === "payment" && (s.key === "review" || s.key === "delivery"));

              return (
                <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: isActive ? "#1a5c2a" : isPast ? "#84cc16" : "#e2e8f0",
                      color: isActive ? "white" : isPast ? "#1a1a1a" : "#718096",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                      fontWeight: 800,
                    }}
                  >
                    {isPast ? "✓" : s.num}
                  </div>
                  <span style={{ fontSize: 14, fontWeight: isActive ? 800 : 600, color: isActive ? "#1a1a1a" : "#718096" }}>
                    {s.label}
                  </span>
                  {idx < steps.length - 1 && (
                    <div style={{ width: 40, height: 2, background: isPast ? "#84cc16" : "#e2e8f0", margin: "0 8px" }} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* STEP 1: CART REVIEW */}
        {step === "review" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 32, alignItems: "start" }}>
            <div style={{ background: "white", borderRadius: 16, border: "1.5px solid #ebebeb", padding: "28px" }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: "#1a1a1a", marginBottom: 20 }}>
                1. Review Your Cart Items
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {cart.map((item) => (
                  <div key={item.id} style={{ display: "flex", gap: 16, alignItems: "center", borderBottom: "1px solid #f0f0f0", paddingBottom: 14 }}>
                    <div style={{ width: 60, height: 60, borderRadius: 8, background: "#f8f9fa", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Image src={item.image} alt={item.name} width={50} height={50} style={{ objectFit: "contain" }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 14, fontWeight: 700, color: "#1a1a1a", margin: "0 0 2px 0" }}>{item.name}</p>
                      <p style={{ fontSize: 12, color: "#718096", margin: 0 }}>Qty: {item.qty} × {item.priceDisplay}</p>
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 800, color: "#1a5c2a" }}>
                      {formatRWF(item.price * item.qty)}
                    </span>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24 }}>
                <Link href="/cart" style={{ color: "#1a5c2a", fontSize: 13, fontWeight: 700, textDecoration: "none" }}>
                  ← Modify Cart Items
                </Link>
                <button
                  type="button"
                  onClick={() => setStep("delivery")}
                  style={{
                    background: "#1a5c2a",
                    color: "white",
                    padding: "12px 28px",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 800,
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Continue to Delivery Info →
                </button>
              </div>
            </div>

            {/* Sidebar Summary */}
            <div style={{ background: "white", borderRadius: 16, border: "1.5px solid #ebebeb", padding: "24px" }}>
              <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 16px 0" }}>Order Summary</h3>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#555", marginBottom: 10 }}>
                <span>Subtotal ({cart.reduce((s, i) => s + i.qty, 0)} items)</span>
                <span style={{ fontWeight: 700 }}>{formatRWF(subtotal)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#555", marginBottom: 16 }}>
                <span>Kigali Delivery</span>
                <span style={{ fontWeight: 700, color: deliveryFee === 0 ? "#1a5c2a" : "#1a1a1a" }}>
                  {deliveryFee === 0 ? "FREE" : formatRWF(deliveryFee)}
                </span>
              </div>
              <div style={{ borderTop: "1.5px solid #f0f0f0", paddingTop: 14, display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 800 }}>
                <span>Total</span>
                <span style={{ color: "#1a5c2a" }}>{formatRWF(total)}</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: DELIVERY INFO */}
        {step === "delivery" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 32, alignItems: "start" }}>
            <div style={{ background: "white", borderRadius: 16, border: "1.5px solid #ebebeb", padding: "28px" }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: "#1a1a1a", marginBottom: 20 }}>
                2. Kigali Delivery Details
              </h2>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={lbl}>First Name *</label>
                  <input
                    type="text"
                    value={shipping.firstName}
                    onChange={(e) => setShipping({ ...shipping, firstName: e.target.value })}
                    style={inp(!!errors.firstName)}
                    placeholder="e.g. Jean Paul"
                  />
                  {errors.firstName && <span style={{ color: "#e53e3e", fontSize: 11 }}>{errors.firstName}</span>}
                </div>
                <div>
                  <label style={lbl}>Last Name *</label>
                  <input
                    type="text"
                    value={shipping.lastName}
                    onChange={(e) => setShipping({ ...shipping, lastName: e.target.value })}
                    style={inp(!!errors.lastName)}
                    placeholder="e.g. Habimana"
                  />
                  {errors.lastName && <span style={{ color: "#e53e3e", fontSize: 11 }}>{errors.lastName}</span>}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={lbl}>Phone Number (MTN / Airtel) *</label>
                  <input
                    type="tel"
                    value={shipping.phone}
                    onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                    style={inp(!!errors.phone)}
                    placeholder="0788 123 456"
                  />
                  {errors.phone && <span style={{ color: "#e53e3e", fontSize: 11 }}>{errors.phone}</span>}
                </div>
                <div>
                  <label style={lbl}>Email Address *</label>
                  <input
                    type="email"
                    value={shipping.email}
                    onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                    style={inp(!!errors.email)}
                    placeholder="name@example.com"
                  />
                  {errors.email && <span style={{ color: "#e53e3e", fontSize: 11 }}>{errors.email}</span>}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={lbl}>City</label>
                  <input type="text" readOnly value="Kigali" style={{ ...inp(), background: "#f0f0f0", color: "#666" }} />
                </div>
                <div>
                  <label style={lbl}>District *</label>
                  <select
                    value={shipping.district}
                    onChange={(e) => setShipping({ ...shipping, district: e.target.value })}
                    style={inp()}
                  >
                    <option value="Gasabo">Gasabo</option>
                    <option value="Kicukiro">Kicukiro</option>
                    <option value="Nyarugenge">Nyarugenge</option>
                  </select>
                </div>
                <div>
                  <label style={lbl}>Sector / Area</label>
                  <input
                    type="text"
                    value={shipping.sector}
                    onChange={(e) => setShipping({ ...shipping, sector: e.target.value })}
                    style={inp()}
                    placeholder="e.g. Kimironko, Remera..."
                  />
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={lbl}>Street Address & House / Gate Number *</label>
                <input
                  type="text"
                  value={shipping.address}
                  onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                  style={inp(!!errors.address)}
                  placeholder="e.g. KG 201 St, House 14 near Kimironko Market"
                />
                {errors.address && <span style={{ color: "#e53e3e", fontSize: 11 }}>{errors.address}</span>}
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={lbl}>Delivery Instructions (Optional)</label>
                <textarea
                  value={shipping.deliveryNote}
                  onChange={(e) => setShipping({ ...shipping, deliveryNote: e.target.value })}
                  style={{ ...inp(), height: 70, paddingTop: 10 }}
                  placeholder="e.g. Call before arrival, leave with security guard..."
                />
              </div>

              {/* Delivery Speed Options */}
              <div style={{ marginBottom: 28 }}>
                <label style={lbl}>Delivery Option</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <label
                    style={{
                      border: `1.5px solid ${shipping.method === "standard" ? "#1a5c2a" : "#e2e8f0"}`,
                      background: shipping.method === "standard" ? "#f0fdf4" : "white",
                      borderRadius: 10,
                      padding: "14px",
                      display: "flex",
                      flexDirection: "column",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: "#1a1a1a" }}>Standard Delivery</span>
                      <input
                        type="radio"
                        name="method"
                        checked={shipping.method === "standard"}
                        onChange={() => setShipping({ ...shipping, method: "standard" })}
                        style={{ accentColor: "#1a5c2a" }}
                      />
                    </div>
                    <span style={{ fontSize: 12, color: "#718096" }}>Same-day within 3-4 hours</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#1a5c2a", marginTop: 4 }}>
                      {subtotal > 10000 ? "FREE" : "RWF 1,500"}
                    </span>
                  </label>

                  <label
                    style={{
                      border: `1.5px solid ${shipping.method === "express" ? "#1a5c2a" : "#e2e8f0"}`,
                      background: shipping.method === "express" ? "#f0fdf4" : "white",
                      borderRadius: 10,
                      padding: "14px",
                      display: "flex",
                      flexDirection: "column",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: "#1a1a1a" }}>Priority Express</span>
                      <input
                        type="radio"
                        name="method"
                        checked={shipping.method === "express"}
                        onChange={() => setShipping({ ...shipping, method: "express" })}
                        style={{ accentColor: "#1a5c2a" }}
                      />
                    </div>
                    <span style={{ fontSize: 12, color: "#718096" }}>Under 90 minutes dispatch</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#1a5c2a", marginTop: 4 }}>
                      RWF 3,000
                    </span>
                  </label>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <button
                  type="button"
                  onClick={() => setStep("review")}
                  style={{ background: "none", border: "none", color: "#718096", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
                >
                  ← Back to Review
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateDelivery()) setStep("payment");
                  }}
                  style={{
                    background: "#1a5c2a",
                    color: "white",
                    padding: "12px 28px",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 800,
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Proceed to Payment →
                </button>
              </div>
            </div>

            {/* Sidebar Summary */}
            <div style={{ background: "white", borderRadius: 16, border: "1.5px solid #ebebeb", padding: "24px" }}>
              <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 16px 0" }}>Order Summary</h3>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#555", marginBottom: 10 }}>
                <span>Subtotal ({cart.reduce((s, i) => s + i.qty, 0)} items)</span>
                <span style={{ fontWeight: 700 }}>{formatRWF(subtotal)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#555", marginBottom: 16 }}>
                <span>Delivery Fee</span>
                <span style={{ fontWeight: 700, color: deliveryFee === 0 ? "#1a5c2a" : "#1a1a1a" }}>
                  {deliveryFee === 0 ? "FREE" : formatRWF(deliveryFee)}
                </span>
              </div>
              <div style={{ borderTop: "1.5px solid #f0f0f0", paddingTop: 14, display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 800 }}>
                <span>Total</span>
                <span style={{ color: "#1a5c2a" }}>{formatRWF(total)}</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: PAYMENT */}
        {step === "payment" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 32, alignItems: "start" }}>
            <div style={{ background: "white", borderRadius: 16, border: "1.5px solid #ebebeb", padding: "28px" }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: "#1a1a1a", marginBottom: 20 }}>
                3. Payment
              </h2>

              {/* Total Header Row (As in the image: Total on left, Amount in bold red on right) */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingBottom: 16,
                  borderBottom: "1.5px solid #f1f5f9",
                  marginBottom: 20,
                }}
              >
                <span style={{ fontSize: 18, fontWeight: 800, color: "#0f172a" }}>Total</span>
                <span style={{ fontSize: 24, fontWeight: 900, color: "#dc2626" }}>
                  {total.toLocaleString("en-US")}Fr
                </span>
              </div>

              {/* MomoPay Option Block (Matching screenshot) */}
              <div
                style={{
                  border: "1.5px solid #fecaca",
                  background: "#fff5f5",
                  borderRadius: 14,
                  padding: "20px",
                  marginBottom: 20,
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  {/* Red radio button */}
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={true}
                    readOnly
                    style={{
                      width: 20,
                      height: 20,
                      marginTop: 2,
                      accentColor: "#dc2626",
                      cursor: "default",
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        margin: "0 0 6px 0",
                        fontSize: 16,
                        fontWeight: 900,
                        color: "#dc2626",
                        letterSpacing: "-0.2px",
                      }}
                    >
                      MomoPay
                    </p>
                    <p
                      style={{
                        margin: "0 0 14px 0",
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#1e293b",
                        lineHeight: 1.5,
                      }}
                    >
                      Please pay on <strong style={{ color: "#dc2626" }}>53533</strong> (Inzovu Supermarket) to confirm your order.{" "}
                      <span
                        style={{
                          fontFamily: "monospace",
                          fontSize: 15,
                          background: "#fee2e2",
                          padding: "2px 6px",
                          borderRadius: 4,
                          color: "#991b1b",
                          fontWeight: 800,
                        }}
                      >
                        *182*8*1*53533#
                      </span>
                    </p>

                    {/* Quick Dial and Copy actions */}
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                      <a
                        href="tel:*182*8*1*53533%23"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          background: "#dc2626",
                          color: "white",
                          padding: "8px 16px",
                          borderRadius: 8,
                          fontSize: 13,
                          fontWeight: 700,
                          textDecoration: "none",
                        }}
                      >
                        📞 Tap to Dial Code
                      </a>
                      <button
                        type="button"
                        onClick={copyMomoCode}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          background: copiedCode ? "#16a34a" : "white",
                          color: copiedCode ? "white" : "#334155",
                          border: "1.5px solid #cbd5e1",
                          padding: "8px 16px",
                          borderRadius: 8,
                          fontSize: 13,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        {copiedCode ? "✓ USSD Code Copied!" : "📋 Copy *182*8*1*53533#"}
                      </button>
                    </div>

                    {/* Customer Instruction Box */}
                    <div
                      style={{
                        background: "#ffffff",
                        border: "1.5px solid #fed7aa",
                        borderRadius: 10,
                        padding: "14px 16px",
                        marginBottom: 16,
                      }}
                    >
                      <p style={{ margin: "0 0 4px 0", fontSize: 13, fontWeight: 800, color: "#c2410c" }}>
                        ⚡ Already paid on Momo code?
                      </p>
                      <p style={{ margin: 0, fontSize: 12.5, color: "#475569", lineHeight: 1.45 }}>
                        If you have already paid on Momo code <strong>*182*8*1*53533#</strong>, press the <strong>&quot;Place Order&quot;</strong> button below to confirm. Our team will verify your transaction and dispatch immediately!
                      </p>
                    </div>

                    {/* Optional Payer Phone & MoMo Reference Input */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                          MoMo Payer Phone Number
                        </label>
                        <input
                          type="tel"
                          value={payment.momoNumber}
                          onChange={(e) => setPayment({ ...payment, momoNumber: e.target.value })}
                          placeholder="0788 123 456"
                          style={{ ...inp(), height: 38, background: "white" }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                          SMS Transaction ID / Ref (Optional)
                        </label>
                        <input
                          type="text"
                          value={payment.momoRef}
                          onChange={(e) => setPayment({ ...payment, momoRef: e.target.value })}
                          placeholder="e.g. 1048291054"
                          style={{ ...inp(), height: 38, background: "white" }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Privacy Policy text matching screenshot */}
              <p
                style={{
                  fontSize: 13,
                  color: "#64748b",
                  lineHeight: 1.5,
                  margin: "0 0 16px 0",
                }}
              >
                Your personal data will be used to process your order, support your experience throughout this website, and for other purposes described in our{" "}
                <Link href="/about" style={{ color: "#dc2626", fontWeight: 700, textDecoration: "none" }}>
                  privacy policy
                </Link>
                .
              </p>

              {/* Terms Checkbox matching screenshot */}
              <div style={{ marginBottom: 24 }}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    fontSize: 13,
                    color: "#334155",
                    cursor: "pointer",
                    lineHeight: 1.4,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={payment.agreedToTerms}
                    onChange={(e) => setPayment({ ...payment, agreedToTerms: e.target.checked })}
                    style={{
                      width: 18,
                      height: 18,
                      marginTop: 2,
                      accentColor: "#dc2626",
                      cursor: "pointer",
                    }}
                  />
                  <span>
                    I have read and agree to the Refund and Return Policy{" "}
                    <Link href="/faq" style={{ color: "#2563eb", fontWeight: 700, textDecoration: "underline" }}>
                      terms and conditions *
                    </Link>
                  </span>
                </label>
                {errors.terms && (
                  <p style={{ color: "#e53e3e", fontSize: 12, fontWeight: 600, margin: "6px 0 0 28px" }}>
                    {errors.terms}
                  </p>
                )}
              </div>

              {/* Navigation & Submit Buttons */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <button
                  type="button"
                  onClick={() => setStep("delivery")}
                  style={{ background: "none", border: "none", color: "#718096", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
                >
                  ← Back to Delivery Info
                </button>
                <button
                  type="button"
                  id="place-order-btn"
                  onClick={handlePlaceOrder}
                  disabled={isPlacing || !payment.agreedToTerms}
                  style={{
                    background: isPlacing ? "#718096" : "#dc2626",
                    color: "white",
                    padding: "14px 36px",
                    borderRadius: 8,
                    fontSize: 15,
                    fontWeight: 800,
                    border: "none",
                    cursor: isPlacing || !payment.agreedToTerms ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    boxShadow: "0 4px 14px rgba(220,38,38,0.25)",
                  }}
                >
                  {isPlacing ? "Confirming Order..." : `Place Order (${total.toLocaleString("en-US")}Fr) →`}
                </button>
              </div>
            </div>

            {/* Sidebar Summary */}
            <div style={{ background: "white", borderRadius: 16, border: "1.5px solid #ebebeb", padding: "24px" }}>
              <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 16px 0" }}>Order Summary</h3>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#555", marginBottom: 10 }}>
                <span>Subtotal</span>
                <span style={{ fontWeight: 700 }}>{formatRWF(subtotal)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#555", marginBottom: 16 }}>
                <span>Delivery ({shipping.district})</span>
                <span style={{ fontWeight: 700, color: deliveryFee === 0 ? "#1a5c2a" : "#1a1a1a" }}>
                  {deliveryFee === 0 ? "FREE" : formatRWF(deliveryFee)}
                </span>
              </div>
              <div style={{ borderTop: "1.5px solid #f0f0f0", paddingTop: 14, display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 800 }}>
                <span>Total</span>
                <span style={{ color: "#1a5c2a" }}>{formatRWF(total)}</span>
              </div>
              <p style={{ fontSize: 12, color: "#718096", marginTop: 14, margin: "14px 0 0 0" }}>
                Delivering to: {shipping.address || "Kigali Address"}
              </p>
            </div>
          </div>
        )}

        {/* STEP 4: CONFIRMATION */}
        {step === "confirmation" && createdOrder && (
          <div style={{ maxWidth: 720, margin: "0 auto", background: "white", borderRadius: 18, border: "1.5px solid #ebebeb", padding: "40px 36px", textAlign: "center" }}>
            <div style={{ width: 72, height: 72, borderRadius: "50%", background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#1a5c2a" strokeWidth="2.5"><path d="M20 6L9 17l-5-5" /></svg>
            </div>

            <h1 style={{ fontSize: 28, fontWeight: 800, color: "#1a1a1a", marginBottom: 8 }}>
              Order Placed Successfully!
            </h1>
            <p style={{ fontSize: 15, color: "#718096", marginBottom: 24 }}>
              Murakoze! Your fresh market order has been received and sent to our fulfillment dispatch in Kigali.
            </p>

            <div style={{ background: "#f8f9fa", borderRadius: 12, padding: "20px", display: "inline-block", border: "1px solid #e2e8f0", marginBottom: 28 }}>
              <p style={{ fontSize: 12, color: "#718096", textTransform: "uppercase", fontWeight: 700, margin: "0 0 4px 0" }}>
                Your Order Reference Number
              </p>
              <p style={{ fontSize: 24, fontWeight: 800, color: "#1a5c2a", margin: 0, letterSpacing: "0.05em" }}>
                {createdOrder.id}
              </p>
            </div>

            <div style={{ borderTop: "1px solid #f0f0f0", borderBottom: "1px solid #f0f0f0", padding: "20px 0", marginBottom: 28, textAlign: "left" }}>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: "#1a1a1a", marginBottom: 12 }}>Delivery Details</h3>
              <p style={{ fontSize: 13, color: "#4a5568", margin: "0 0 6px 0" }}>
                <strong>Customer:</strong> {createdOrder.customer.firstName} {createdOrder.customer.lastName} ({createdOrder.customer.phone})
              </p>
              <p style={{ fontSize: 13, color: "#4a5568", margin: "0 0 6px 0" }}>
                <strong>Destination:</strong> {createdOrder.customer.address}, {createdOrder.customer.district}, Kigali
              </p>
              <p style={{ fontSize: 13, color: "#4a5568", margin: "0 0 6px 0" }}>
                <strong>Total Amount:</strong> {formatRWF(createdOrder.total)} ({createdOrder.paymentStatus})
              </p>
            </div>

            <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
              <Link
                href={`/track-order?id=${createdOrder.id}`}
                style={{
                  background: "#1a5c2a",
                  color: "white",
                  padding: "13px 28px",
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                Track My Order →
              </Link>
              <Link
                href="/shop"
                style={{
                  background: "#f0f0f0",
                  color: "#1a1a1a",
                  padding: "13px 24px",
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </main>

      <TrustBadges />
      <Footer />
    </div>
  );
}
