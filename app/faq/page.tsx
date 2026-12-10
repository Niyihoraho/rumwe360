"use client";

import Link from "next/link";
import { useState } from "react";
import Header from "../components/Header";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const FAQ_ITEMS = [
  {
    q: "How does delivery work in Kigali?",
    a: "We deliver across all sectors of Kigali (Gasabo, Kicukiro, and Nyarugenge). Deliveries placed before 2:00 PM are delivered same-day within 3 to 4 hours. Delivery fee is RWF 1,500 across Kigali.",
  },
  {
    q: "How do I pay using MTN Mobile Money (*182#) or Airtel Money (*500#)?",
    a: "At checkout, select 'MTN Mobile Money' or 'Airtel Money' and enter your Rwanda mobile phone number. When you click 'Place Order', you will receive an automatic prompt on your phone asking you to enter your MoMo PIN to authorize payment. Alternatively, you can choose Cash on Delivery.",
  },
  {
    q: "How do you guarantee the freshness of fruits and vegetables?",
    a: "We source our vegetables and fruits directly from certified farm cooperatives in Musanze, Rwamagana, and Bugesera. Produce is harvested in the early morning and stored in temperature-controlled fulfillment rooms. Every single item undergoes a 3-point freshness check before being packed in food-grade bags.",
  },
  {
    q: "What happens if an item is damaged or does not meet my expectations?",
    a: "We have a 100% Customer Happiness Guarantee. If any fruit or vegetable arrives damaged or not fresh, you can inspect it upon delivery and our courier will either swap it immediately or credit your account / MoMo balance within 1 hour.",
  },
  {
    q: "How do I track my order status?",
    a: "When you place an order, you will receive an Order ID (e.g. RW-89472615). You can visit our 'Track Order' page anytime and enter your Order ID or phone number to see live updates (Order Placed → Packing → Out for Delivery → Delivered).",
  },
  {
    q: "Can I place bulk orders for restaurants, events, or large families?",
    a: "Yes! We supply fresh groceries to restaurants, cafes, and large households across Kigali. For custom crates, 25kg+ sacks of rice, or wholesale weekly vegetable deliveries, please reach out via our Contact page or call +250 788 123 456.",
  },
];

export default function FAQPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#fbfbfa" }}>
      <Header />
      <Navbar />

      {/* Breadcrumb */}
      <div style={{ background: "white", borderBottom: "1px solid #ebebeb" }}>
        <div style={{ maxWidth: 1320, margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#718096" }}>
          <Link href="/" style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>Home</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <span style={{ color: "#1a1a1a", fontWeight: 700 }}>FAQs</span>
        </div>
      </div>

      <main style={{ flex: 1, maxWidth: 900, margin: "0 auto", padding: "48px 24px", width: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: 44 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: "#1a5c2a", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Help & Knowledge Base
          </span>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: "#1a1a1a", margin: "8px 0 12px 0" }}>
            Frequently Asked Questions
          </h1>
          <p style={{ fontSize: 15, color: "#718096", maxWidth: 540, margin: "0 auto" }}>
            Everything you need to know about shopping, payment options, and grocery delivery with Rumwe360 in Kigali.
          </p>
        </div>

        {/* FAQ Accordion */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 48 }}>
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                style={{
                  background: "white",
                  borderRadius: 14,
                  border: `1.5px solid ${isOpen ? "#1a5c2a" : "#ebebeb"}`,
                  overflow: "hidden",
                  transition: "all 0.2s",
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  style={{
                    width: "100%",
                    padding: "20px 24px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    fontFamily: "inherit",
                  }}
                >
                  <span style={{ fontSize: 16, fontWeight: 700, color: isOpen ? "#1a5c2a" : "#1a1a1a" }}>
                    {item.q}
                  </span>
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: isOpen ? "#f0fdf4" : "#f1f5f9",
                      color: isOpen ? "#1a5c2a" : "#718096",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 800,
                      fontSize: 16,
                      flexShrink: 0,
                      marginLeft: 12,
                    }}
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                {isOpen && (
                  <div style={{ padding: "0 24px 22px", fontSize: 14, color: "#4a5568", lineHeight: 1.7, borderTop: "1px solid #f8f9fa" }}>
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Need more help banner */}
        <div style={{ background: "#f0fdf4", border: "1.5px solid #d0ebd6", borderRadius: 16, padding: "28px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: "#1a1a1a", margin: "0 0 4px 0" }}>Still have questions?</h3>
            <p style={{ fontSize: 13, color: "#4a5568", margin: 0 }}>Our customer support team is available from 7:00 AM to 9:00 PM every day.</p>
          </div>
          <a
            href="https://wa.me/250788123456"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "#1a5c2a",
              color: "white",
              padding: "10px 22px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .16 5.33.16 11.9c0 2.1.55 4.14 1.6 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.57 0 11.9-5.33 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42zm-8.46 18.31h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.76.99 1-3.66-.23-.38a9.86 9.86 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.89-9.88 9.89zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
            </svg>
            Chat on WhatsApp
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}
