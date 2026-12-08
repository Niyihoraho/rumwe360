"use client";

import Image from "next/image";
import Link from "next/link";
import Header from "../components/Header";
import Navbar from "../components/Navbar";
import TrustBadges from "../components/TrustBadges";
import Footer from "../components/Footer";

export default function AboutPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#fbfbfa" }}>
      <Header />
      <Navbar />

      {/* Breadcrumb */}
      <div style={{ background: "white", borderBottom: "1px solid #ebebeb" }}>
        <div style={{ maxWidth: 1320, margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#718096" }}>
          <Link href="/" style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>Home</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <span style={{ color: "#1a1a1a", fontWeight: 700 }}>About Us</span>
        </div>
      </div>

      <main style={{ flex: 1, maxWidth: 1100, margin: "0 auto", padding: "48px 24px", width: "100%" }}>
        {/* Hero Section */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: "#1a5c2a", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            The Rumwe360 Story
          </span>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: "#1a1a1a", margin: "8px 0 16px 0" }}>
            Connecting Rwandan Farmers Directly to Your Kitchen
          </h1>
          <p style={{ fontSize: 16, color: "#4a5568", maxWidth: 700, margin: "0 auto", lineHeight: 1.7 }}>
            Rumwe360 was founded in Kigali with a single clear purpose: to make farm-fresh, premium quality groceries accessible, affordable, and delivered directly to households with zero hassle.
          </p>
        </div>

        {/* Feature Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, marginBottom: 56 }}>
          {[
            {
              title: "Farm to Fork in 24 Hours",
              desc: "Produce harvested from local farms in Musanze and Eastern Province reaches our fulfillment hub and your gate within 24 hours.",
              icon: "🌱",
            },
            {
              title: "Fair Pricing for Farmers",
              desc: "By removing unnecessary middlemen, our partner farmers receive fair, sustainable income while keeping your grocery bills low.",
              icon: "🤝",
            },
            {
              title: "Strict Quality Control",
              desc: "Every head of lettuce, tomato bunch, and fruit is individually inspected for ripeness, aroma, and crispness before packing.",
              icon: "✨",
            },
          ].map((item, i) => (
            <div
              key={i}
              style={{
                background: "white",
                borderRadius: 16,
                border: "1.5px solid #ebebeb",
                padding: "32px 24px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 32, marginBottom: 16 }}>{item.icon}</div>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: "#1a1a1a", marginBottom: 10 }}>{item.title}</h3>
              <p style={{ fontSize: 14, color: "#718096", lineHeight: 1.6, margin: 0 }}>{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Kigali Coverage Banner */}
        <div
          style={{
            background: "linear-gradient(135deg, #1a5c2a 0%, #2d8a3e 100%)",
            borderRadius: 18,
            padding: "48px",
            color: "white",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 40,
            alignItems: "center",
            marginBottom: 56,
          }}
        >
          <div>
            <span style={{ background: "rgba(132,204,22,0.25)", color: "#84cc16", fontSize: 11, fontWeight: 800, padding: "4px 12px", borderRadius: 20 }}>
              KIGALI SERVICE HUBS
            </span>
            <h2 style={{ fontSize: 28, fontWeight: 800, margin: "12px 0 16px 0" }}>
              Serving Every Neighborhood Across Kigali
            </h2>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.85)", lineHeight: 1.7, margin: "0 0 24px 0" }}>
              From Kimironko and Kibagabaga to Kicukiro, Kiyovu, and Nyarutarama, our dedicated fleet of temperature-protected courier bikes ensure your fresh fruits and dairy arrive in pristine condition.
            </p>
            <Link
              href="/shop"
              style={{
                display: "inline-block",
                background: "#84cc16",
                color: "#1a1a1a",
                padding: "12px 28px",
                borderRadius: 50,
                fontSize: 14,
                fontWeight: 800,
                textDecoration: "none",
              }}
            >
              Start Your Order Today
            </Link>
          </div>

          <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 14, padding: "28px", border: "1px solid rgba(255,255,255,0.2)" }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 14 }}>Operational Standards</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 12, fontSize: 13, color: "rgba(255,255,255,0.9)" }}>
              <li style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: "#84cc16", fontWeight: 800 }}>✓</span> Order cutoff at 2:00 PM for same-day delivery
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: "#84cc16", fontWeight: 800 }}>✓</span> Instant payment with MTN MoMo (*182#) & Airtel
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: "#84cc16", fontWeight: 800 }}>✓</span> Temperature-regulated transport containers
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: "#84cc16", fontWeight: 800 }}>✓</span> Dedicated customer happiness team on WhatsApp
              </li>
            </ul>
          </div>
        </div>
      </main>

      <TrustBadges />
      <Footer />
    </div>
  );
}
