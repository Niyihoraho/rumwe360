"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subError, setSubError] = useState("");

  const handleSub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    setSubmitting(true);
    setSubError("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.success || data.error === "Email already subscribed") {
        setSubscribed(true);
        setEmail("");
      } else {
        setSubError(data.error || "Failed to subscribe. Please try again.");
      }
    } catch {
      setSubError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer style={{ background: "#0e3d1a", color: "white" }}>
      <div className="rw-container" style={{ paddingTop: 48, paddingBottom: 32 }}>
        <div className="rw-footer-grid">
          {/* Brand Info */}
          <div>
            <Link href="/" style={{ display: "inline-block", marginBottom: 16 }}>
              <Image
                src="/image/logo-rumwe.png"
                alt="Rumwe360"
                width={150}
                height={42}
                style={{ objectFit: "contain", filter: "brightness(0) invert(1)" }}
              />
            </Link>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.72)", lineHeight: 1.7, marginBottom: 24, maxWidth: 320 }}>
              Rwanda&apos;s trusted online fresh grocery store. We deliver farm-fresh vegetables, seasonal fruits, dairy, and household essentials straight from local farmers to your Kigali doorstep.
            </p>

            <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>Stay updated with weekly farm specials</p>
            {subscribed ? (
              <div
                style={{
                  background: "rgba(132,204,22,0.15)",
                  border: "1px solid rgba(132,204,22,0.3)",
                  borderRadius: 8,
                  padding: "10px 14px",
                  fontSize: 13,
                  color: "#84cc16",
                  fontWeight: 600,
                }}
              >
                ✓ Murakoze! You are now subscribed to fresh market deals.
              </div>
            ) : (
              <div>
                <form onSubmit={handleSub} style={{ display: "flex", gap: 8, maxWidth: 360, flexWrap: "wrap" }}>
                  <input
                    type="email"
                    id="newsletter-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    disabled={submitting}
                    style={{
                      flex: "1 1 180px",
                      minWidth: 0,
                      height: 42,
                      padding: "0 14px",
                      borderRadius: 8,
                      border: "1px solid rgba(255,255,255,0.2)",
                      background: "rgba(255,255,255,0.08)",
                      color: "white",
                      fontSize: 13,
                      outline: "none",
                      fontFamily: "inherit",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#84cc16")}
                    onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.2)")}
                  />
                  <button
                    type="submit"
                    id="newsletter-submit"
                    disabled={submitting}
                    style={{
                      height: 42,
                      padding: "0 18px",
                      background: submitting ? "#4d7c0f" : "#84cc16",
                      color: "#1a1a1a",
                      border: "none",
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: submitting ? "not-allowed" : "pointer",
                      fontFamily: "inherit",
                      whiteSpace: "nowrap",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) => { if (!submitting) e.currentTarget.style.background = "#a3e635"; }}
                    onMouseLeave={(e) => { if (!submitting) e.currentTarget.style.background = "#84cc16"; }}
                  >
                    {submitting ? "Joining..." : "Subscribe"}
                  </button>
                </form>
                {subError && (
                  <p style={{ margin: "6px 0 0 0", fontSize: 12, color: "#f87171" }}>
                    {subError}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Quick Categories */}
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, color: "white" }}>Categories</h3>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 11, padding: 0, margin: 0 }}>
              {[
                { name: "All Categories", href: "/categories" },
                { name: "Fruits & Vegetables", href: "/categories/fruits-vegetables" },
                { name: "Groceries & Grains", href: "/categories/groceries" },
                { name: "Beverages & Dairy", href: "/categories/beverages" },
                { name: "Household Essentials", href: "/categories/household" },
                { name: "Personal Care", href: "/categories/personal-care" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    style={{
                      fontSize: 13,
                      color: "rgba(255,255,255,0.72)",
                      textDecoration: "none",
                      transition: "color 0.2s",
                    }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "#84cc16")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "rgba(255,255,255,0.72)")}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, color: "white" }}>Customer Care</h3>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 11, padding: 0, margin: 0 }}>
              {[
                { name: "Track My Order", href: "/track-order" },
                { name: "View Shopping Cart", href: "/cart" },
                { name: "Checkout & Delivery", href: "/checkout" },
                { name: "Frequently Asked Questions", href: "/faq" },
                { name: "About Rumwe360", href: "/about" },
                { name: "Contact Support", href: "/contact" },
                { name: "Admin Portal", href: "/admin" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    style={{
                      fontSize: 13,
                      color: "rgba(255,255,255,0.72)",
                      textDecoration: "none",
                      transition: "color 0.2s",
                    }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "#84cc16")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "rgba(255,255,255,0.72)")}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, color: "white" }}>Kigali Hub</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                { label: "KG 201 St, Kimironko Market Hub, Gasabo, Kigali", icon: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" },
                { label: "+250 788 123 456 / +250 783 999 888", icon: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" },
                { label: "support@rumwe360.rw", icon: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6" },
                { label: "Mon-Sat: 7:00 AM – 9:00 PM | Sun: 8:00 AM – 6:00 PM", icon: "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14h-2V7h2zm0 0" },
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#84cc16" strokeWidth="2" style={{ marginTop: 2, flexShrink: 0 }}>
                    <path d={item.icon} />
                  </svg>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", lineHeight: 1.5, margin: 0 }}>{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>



        {/* Copyright */}
        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,0.1)",
            paddingTop: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", margin: 0 }}>
            © {new Date().getFullYear()} Rumwe360 Fresh Market. All rights reserved. Made for Rwanda.
          </p>
          <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            {[
              { name: "About Us", href: "/about" },
              { name: "Help & FAQ", href: "/faq" },
              { name: "Contact", href: "/contact" },
              { name: "Admin", href: "/admin" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", textDecoration: "none" }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "#84cc16")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "rgba(255,255,255,0.5)")}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
