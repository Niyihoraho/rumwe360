"use client";

import Link from "next/link";
import { useState } from "react";
import Header from "../components/Header";
import Navbar from "../components/Navbar";
import TrustBadges from "../components/TrustBadges";
import Footer from "../components/Footer";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "order", message: "" });
  const [sent, setSent] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setIsSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setSent(true);
      } else {
        alert(data.error || "Failed to send message. Please try again.");
      }
    } catch {
      alert("Network error. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#fbfbfa" }}>
      <Header />
      <Navbar />

      {/* Breadcrumb */}
      <div style={{ background: "white", borderBottom: "1px solid #ebebeb" }}>
        <div style={{ maxWidth: 1320, margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#718096" }}>
          <Link href="/" style={{ color: "#1a5c2a", textDecoration: "none", fontWeight: 600 }}>Home</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
          <span style={{ color: "#1a1a1a", fontWeight: 700 }}>Contact Us</span>
        </div>
      </div>

      <main style={{ flex: 1, maxWidth: 1200, margin: "0 auto", padding: "48px 24px", width: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: "#1a5c2a", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Customer Support
          </span>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: "#1a1a1a", margin: "8px 0 12px 0" }}>
            We&apos;re Here to Help
          </h1>
          <p style={{ fontSize: 15, color: "#718096", maxWidth: 600, margin: "0 auto" }}>
            Have questions about an order, custom grocery bundles, or delivery times in Kigali? Reach out to our customer care team anytime.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: 40, alignItems: "start" }}>
          {/* Contact Details Card */}
          <div style={{ background: "white", borderRadius: 16, border: "1.5px solid #ebebeb", padding: "36px", boxShadow: "0 2px 8px rgba(0,0,0,0.02)" }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#1a1a1a", marginBottom: 24 }}>
              Direct Contact Channels
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <div style={{ display: "flex", gap: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", color: "#1a5c2a", flexShrink: 0 }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
                </div>
                <div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: "#1a1a1a", margin: "0 0 4px 0" }}>Phone & WhatsApp</h3>
                  <p style={{ fontSize: 13, color: "#4a5568", margin: "0 0 2px 0" }}>+250 788 123 456</p>
                  <p style={{ fontSize: 13, color: "#4a5568", margin: 0 }}>+250 783 999 888 (Dispatch)</p>
                </div>
              </div>

              <div style={{ display: "flex", gap: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", color: "#1a5c2a", flexShrink: 0 }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6" /></svg>
                </div>
                <div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: "#1a1a1a", margin: "0 0 4px 0" }}>Email Support</h3>
                  <p style={{ fontSize: 13, color: "#4a5568", margin: "0 0 2px 0" }}>support@rumwe360.rw</p>
                  <p style={{ fontSize: 13, color: "#4a5568", margin: 0 }}>orders@rumwe360.rw</p>
                </div>
              </div>

              <div style={{ display: "flex", gap: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", color: "#1a5c2a", flexShrink: 0 }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" /></svg>
                </div>
                <div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: "#1a1a1a", margin: "0 0 4px 0" }}>Fulfillment Hub</h3>
                  <p style={{ fontSize: 13, color: "#4a5568", lineHeight: 1.5, margin: 0 }}>
                    KG 201 St, Kimironko Market Area<br />
                    Gasabo, Kigali, Rwanda
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", gap: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", color: "#1a5c2a", flexShrink: 0 }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                </div>
                <div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: "#1a1a1a", margin: "0 0 4px 0" }}>Opening Hours</h3>
                  <p style={{ fontSize: 13, color: "#4a5568", margin: "0 0 2px 0" }}>Monday – Saturday: 7:00 AM – 9:00 PM</p>
                  <p style={{ fontSize: 13, color: "#4a5568", margin: 0 }}>Sunday: 8:00 AM – 6:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div style={{ background: "white", borderRadius: 16, border: "1.5px solid #ebebeb", padding: "36px", boxShadow: "0 2px 8px rgba(0,0,0,0.02)" }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#1a1a1a", marginBottom: 12 }}>
              Send Us a Message
            </h2>
            <p style={{ fontSize: 14, color: "#718096", marginBottom: 24 }}>
              Fill in your details and our customer care team will respond within 30 minutes.
            </p>

            {sent ? (
              <div style={{ background: "#f0fdf4", border: "1.5px solid #d0ebd6", borderRadius: 12, padding: "28px", textAlign: "center" }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#1a5c2a", color: "white", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px auto" }}>
                  ✓
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: "#1a1a1a", marginBottom: 6 }}>Message Sent Successfully!</h3>
                <p style={{ fontSize: 13, color: "#4a5568", margin: "0 0 16px 0" }}>
                  Murakoze, {form.name}. Our representative is reviewing your inquiry and will contact you at {form.email}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setForm({ name: "", email: "", phone: "", subject: "order", message: "" });
                  }}
                  style={{ background: "#1a5c2a", color: "white", border: "none", borderRadius: 8, padding: "8px 18px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "#334155", display: "block", marginBottom: 6 }}>Your Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Jean Paul"
                    style={{ width: "100%", height: 42, padding: "0 14px", borderRadius: 8, border: "1.5px solid #e2e8f0", fontSize: 13, outline: "none", fontFamily: "inherit" }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: "#334155", display: "block", marginBottom: 6 }}>Email *</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@example.com"
                      style={{ width: "100%", height: 42, padding: "0 14px", borderRadius: 8, border: "1.5px solid #e2e8f0", fontSize: 13, outline: "none", fontFamily: "inherit" }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: "#334155", display: "block", marginBottom: 6 }}>Phone Number</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="0788 123 456"
                      style={{ width: "100%", height: 42, padding: "0 14px", borderRadius: 8, border: "1.5px solid #e2e8f0", fontSize: 13, outline: "none", fontFamily: "inherit" }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "#334155", display: "block", marginBottom: 6 }}>Topic</label>
                  <select
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    style={{ width: "100%", height: 42, padding: "0 14px", borderRadius: 8, border: "1.5px solid #e2e8f0", fontSize: 13, outline: "none", fontFamily: "inherit", background: "white" }}
                  >
                    <option value="order">Order Tracking & Delivery</option>
                    <option value="produce">Fresh Produce Inquiries</option>
                    <option value="wholesale">Wholesale & Business Supply</option>
                    <option value="feedback">General Feedback</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "#334155", display: "block", marginBottom: 6 }}>Message *</label>
                  <textarea
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="How can we assist you today?"
                    style={{ width: "100%", height: 110, padding: "12px 14px", borderRadius: 8, border: "1.5px solid #e2e8f0", fontSize: 13, outline: "none", fontFamily: "inherit" }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSending}
                  style={{
                    background: isSending ? "#64748b" : "#1a5c2a",
                    color: "white",
                    padding: "13px",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 800,
                    border: "none",
                    cursor: isSending ? "not-allowed" : "pointer",
                    marginTop: 6,
                    transition: "background 0.2s",
                  }}
                >
                  {isSending ? "Sending..." : "Send Inquiry Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <TrustBadges />
      <Footer />
    </div>
  );
}
